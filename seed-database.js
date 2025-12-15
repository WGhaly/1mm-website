const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
    process.exit(1);
  } else {
    console.log('Connected to database for seeding');
  }
});

// Sample IRC EXPO media data
const sampleMedia = [
  {
    title: 'IRC EXPO 2025 Official Launch',
    description: '1 Million Minds announced as Community Partner at IRC EXPO 2025. The event brings together Egyptian inventors and global industry leaders.',
    media_type: 'image',
    media_url: 'https://placehold.co/800x600/007FFF/FFFFFF/png?text=IRC+EXPO+Launch',
    category: 'events',
    tags: 'launch,partnership,announcement',
    event_date: '2025-12-11'
  },
  {
    title: 'Partnership Announcement Video',
    description: 'Official video showcasing 1MM\'s community partner role in supporting Egyptian inventors for IRC EXPO 2025.',
    media_type: 'video',
    media_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    category: 'highlights',
    tags: 'partnership,video,announcement',
    event_date: '2025-12-10'
  },
  {
    title: 'Inventor Showcase Preparation',
    description: 'Behind the scenes of our inventor preparation programs, helping Egyptian innovators protect their IP and prepare for global markets.',
    media_type: 'image',
    media_url: 'https://placehold.co/800x600/007FFF/FFFFFF/png?text=Inventor+Preparation',
    category: 'images',
    tags: 'preparation,inventors,workshop',
    event_date: '2025-11-28'
  },
  {
    title: 'IP Protection Workshop Highlights',
    description: 'Comprehensive training sessions on intellectual property protection and commercialization strategies for Egyptian inventors.',
    media_type: 'video',
    media_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    category: 'videos',
    tags: 'workshop,ip,training',
    event_date: '2025-11-20'
  },
  {
    title: 'Egyptian Innovations Display',
    description: 'Showcase of IP-protected inventions from Egyptian innovators ready for the global market at IRC EXPO 2025.',
    media_type: 'image',
    media_url: 'https://placehold.co/800x600/007FFF/FFFFFF/png?text=Innovation+Display',
    category: 'highlights',
    tags: 'innovations,showcase,ip',
    event_date: '2025-12-05'
  },
  {
    title: 'International Networking Session',
    description: 'Connecting Egyptian inventors with global partners, investors, and industry experts at IRC EXPO 2025.',
    media_type: 'image',
    media_url: 'https://placehold.co/800x600/007FFF/FFFFFF/png?text=Networking+Session',
    category: 'events',
    tags: 'networking,international,partnership',
    event_date: '2025-12-12'
  },
  {
    title: 'Success Stories: Egyptian Inventors',
    description: 'Inspiring stories from Egyptian inventors who successfully commercialized their innovations with 1MM support.',
    media_type: 'video',
    media_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    category: 'highlights',
    tags: 'success,stories,inventors',
    event_date: '2025-11-15'
  },
  {
    title: 'Mentorship Program Launch',
    description: 'Industry experts and successful entrepreneurs guiding young Egyptian inventors through the innovation journey.',
    media_type: 'image',
    media_url: 'https://placehold.co/800x600/007FFF/FFFFFF/png?text=Mentorship+Program',
    category: 'images',
    tags: 'mentorship,guidance,experts',
    event_date: '2025-10-30'
  },
  {
    title: 'Opening Ceremony at St. Regis Hotel',
    description: 'Grand opening ceremony of IRC EXPO 2025 featuring keynote speakers and unveiling of innovative Egyptian technologies.',
    media_type: 'video',
    media_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    category: 'events',
    tags: 'ceremony,opening,stregis',
    event_date: '2025-12-11'
  },
  {
    title: 'Commercialization Strategy Workshop',
    description: 'Expert-led sessions on bringing inventions to market, scaling innovations, and securing investment.',
    media_type: 'image',
    media_url: 'https://placehold.co/800x600/007FFF/FFFFFF/png?text=Strategy+Workshop',
    category: 'images',
    tags: 'commercialization,strategy,market',
    event_date: '2025-11-05'
  },
  {
    title: 'Inventor Testimonials',
    description: 'Egyptian inventors share their experiences with 1MM programs and their journey to IRC EXPO 2025.',
    media_type: 'video',
    media_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    category: 'videos',
    tags: 'testimonials,inventors,experiences',
    event_date: '2025-11-25'
  },
  {
    title: 'Technology Showcase Floor',
    description: 'Overview of the exhibition floor featuring cutting-edge innovations from Egyptian inventors.',
    media_type: 'image',
    media_url: 'https://placehold.co/800x600/007FFF/FFFFFF/png?text=Tech+Showcase',
    category: 'events',
    tags: 'technology,exhibition,showcase',
    event_date: '2025-12-12'
  }
];

// Clear existing media and insert sample data
db.serialize(() => {
  // Clear existing IRC media
  db.run('DELETE FROM irc_media', (err) => {
    if (err) {
      console.error('Error clearing irc_media table:', err);
    } else {
      console.log('Cleared existing IRC media data');
    }
  });

  // Insert sample media
  const stmt = db.prepare(`
    INSERT INTO irc_media (title, description, media_type, media_url, category, tags, event_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  let insertCount = 0;
  sampleMedia.forEach((media) => {
    stmt.run([
      media.title,
      media.description,
      media.media_type,
      media.media_url,
      media.category,
      media.tags,
      media.event_date
    ], (err) => {
      if (err) {
        console.error('Error inserting media:', err);
      } else {
        insertCount++;
        console.log(`✓ Inserted: ${media.title}`);
      }
    });
  });

  stmt.finalize(() => {
    console.log(`\n✅ Database seeded successfully with ${sampleMedia.length} media items!`);
    console.log('You can now access the IRC EXPO gallery at http://localhost:3000/irc-content.html');
    db.close();
  });
});
