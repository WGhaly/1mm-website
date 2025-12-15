const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcrypt');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Session configuration
app.use(session({
  secret: 'your-secret-key-change-this-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true if using HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Authentication middleware
function requireAuth(req, res, next) {
  if (req.session && req.session.authenticated) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized. Please login.' });
}

// Database setup
const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    
    // Create contact_requests table
    db.run(`CREATE TABLE IF NOT EXISTS contact_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      organization TEXT,
      message TEXT NOT NULL,
      category TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('Error creating table:', err);
      }
    });
    
    // Create irc_media table
    db.run(`CREATE TABLE IF NOT EXISTS irc_media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      media_type TEXT NOT NULL,
      media_url TEXT,
      category TEXT,
      tags TEXT,
      event_date TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('Error creating irc_media table:', err);
      }
    });
    
    // Create admin_users table
    db.run(`CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      email TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('Error creating admin_users table:', err);
      } else {
        // Create default admin user if none exists
        db.get('SELECT COUNT(*) as count FROM admin_users', [], (err, row) => {
          if (!err && row.count === 0) {
            // Default credentials: username: admin, password: admin123
            const defaultPassword = 'admin123';
            bcrypt.hash(defaultPassword, 10, (err, hash) => {
              if (!err) {
                db.run('INSERT INTO admin_users (username, password_hash, email) VALUES (?, ?, ?)', 
                  ['admin', hash, 'admin@1mm.com'], 
                  (err) => {
                    if (!err) {
                      console.log('Default admin user created: username=admin, password=admin123');
                    }
                  }
                );
              }
            });
          }
        });
      }
    });
  }
});

// API Routes

// Authentication Routes

// Login
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  
  db.get('SELECT * FROM admin_users WHERE username = ?', [username], async (err, user) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Server error' });
    }
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    
    try {
      const match = await bcrypt.compare(password, user.password_hash);
      
      if (match) {
        req.session.authenticated = true;
        req.session.userId = user.id;
        req.session.username = user.username;
        
        res.json({ 
          success: true, 
          message: 'Login successful',
          user: { id: user.id, username: user.username, email: user.email }
        });
      } else {
        res.status(401).json({ error: 'Invalid username or password' });
      }
    } catch (error) {
      console.error('Error comparing passwords:', error);
      res.status(500).json({ error: 'Server error' });
    }
  });
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to logout' });
    }
    res.json({ success: true, message: 'Logged out successfully' });
  });
});

// Check authentication status
app.get('/api/auth/check', (req, res) => {
  if (req.session && req.session.authenticated) {
    res.json({ 
      authenticated: true, 
      user: { 
        id: req.session.userId, 
        username: req.session.username 
      }
    });
  } else {
    res.json({ authenticated: false });
  }
});

// Submit contact form (public)
app.post('/api/contact', (req, res) => {
  const { name, email, phone, organization, message, category } = req.body;
  
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' });
  }
  
  const sql = `INSERT INTO contact_requests (name, email, phone, organization, message, category) 
               VALUES (?, ?, ?, ?, ?, ?)`;
  
  db.run(sql, [name, email, phone, organization, message, category], function(err) {
    if (err) {
      console.error('Error inserting contact request:', err);
      return res.status(500).json({ error: 'Failed to submit contact request' });
    }
    
    res.json({ 
      success: true, 
      message: 'Thank you! We will get back to you soon.',
      id: this.lastID 
    });
  });
});

// Get all contact requests (for admin panel) - Protected
app.get('/api/admin/contacts', requireAuth, (req, res) => {
  const sql = `SELECT * FROM contact_requests ORDER BY created_at DESC`;
  
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('Error fetching contact requests:', err);
      return res.status(500).json({ error: 'Failed to fetch contact requests' });
    }
    
    res.json({ contacts: rows });
  });
});

// Delete contact request - Protected
app.delete('/api/admin/contacts/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  
  const sql = `DELETE FROM contact_requests WHERE id = ?`;
  
  db.run(sql, [id], function(err) {
    if (err) {
      console.error('Error deleting contact request:', err);
      return res.status(500).json({ error: 'Failed to delete contact request' });
    }
    
    res.json({ success: true, message: 'Contact request deleted' });
  });
});

// IRC Media API Routes

// Get all IRC media
app.get('/api/irc-media', (req, res) => {
  const { category } = req.query;
  let sql = `SELECT * FROM irc_media ORDER BY created_at DESC`;
  let params = [];
  
  if (category && category !== 'all') {
    sql = `SELECT * FROM irc_media WHERE category = ? ORDER BY created_at DESC`;
    params = [category];
  }
  
  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error('Error fetching IRC media:', err);
      return res.status(500).json({ error: 'Failed to fetch IRC media' });
    }
    
    res.json({ media: rows });
  });
});

// Get single IRC media item
app.get('/api/irc-media/:id', (req, res) => {
  const { id } = req.params;
  const sql = `SELECT * FROM irc_media WHERE id = ?`;
  
  db.get(sql, [id], (err, row) => {
    if (err) {
      console.error('Error fetching IRC media item:', err);
      return res.status(500).json({ error: 'Failed to fetch IRC media item' });
    }
    
    if (!row) {
      return res.status(404).json({ error: 'Media item not found' });
    }
    
    res.json(row);
  });
});

// Create IRC media item - Protected
app.post('/api/admin/irc-media', requireAuth, (req, res) => {
  const { title, description, media_type, media_url, category, tags, event_date } = req.body;
  
  if (!title || !media_type || !category) {
    return res.status(400).json({ error: 'Title, media type, and category are required' });
  }
  
  const sql = `INSERT INTO irc_media (title, description, media_type, media_url, category, tags, event_date) 
               VALUES (?, ?, ?, ?, ?, ?, ?)`;
  
  db.run(sql, [title, description, media_type, media_url, category, tags, event_date], function(err) {
    if (err) {
      console.error('Error creating IRC media item:', err);
      return res.status(500).json({ error: 'Failed to create IRC media item' });
    }
    
    res.json({ 
      success: true, 
      message: 'IRC media item created successfully',
      id: this.lastID 
    });
  });
});

// Update IRC media item - Protected
app.put('/api/admin/irc-media/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { title, description, media_type, media_url, category, tags, event_date } = req.body;
  
  if (!title || !media_type || !category) {
    return res.status(400).json({ error: 'Title, media type, and category are required' });
  }
  
  const sql = `UPDATE irc_media 
               SET title = ?, description = ?, media_type = ?, media_url = ?, 
                   category = ?, tags = ?, event_date = ?, updated_at = CURRENT_TIMESTAMP
               WHERE id = ?`;
  
  db.run(sql, [title, description, media_type, media_url, category, tags, event_date, id], function(err) {
    if (err) {
      console.error('Error updating IRC media item:', err);
      return res.status(500).json({ error: 'Failed to update IRC media item' });
    }
    
    res.json({ success: true, message: 'IRC media item updated successfully' });
  });
});

// Delete IRC media item - Protected
app.delete('/api/admin/irc-media/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  
  const sql = `DELETE FROM irc_media WHERE id = ?`;
  
  db.run(sql, [id], function(err) {
    if (err) {
      console.error('Error deleting IRC media item:', err);
      return res.status(500).json({ error: 'Failed to delete IRC media item' });
    }
    
    res.json({ success: true, message: 'IRC media item deleted successfully' });
  });
});

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Admin panel available at http://localhost:${PORT}/admin`);
});
