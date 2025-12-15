// Tab switching
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        
        // Remove active class from all tabs and contents
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked tab and corresponding content
        btn.classList.add('active');
        document.getElementById(tabName + 'Tab').classList.add('active');
        
        // Load data for the active tab
        if (tabName === 'contacts') {
            loadContacts();
        } else if (tabName === 'media') {
            loadMedia();
        }
    });
});

// ===== CONTACTS MANAGEMENT =====

// Load contacts on page load
document.addEventListener('DOMContentLoaded', () => {
    loadContacts();
});

// Refresh button
document.getElementById('refreshBtn').addEventListener('click', loadContacts);

async function loadContacts() {
    const contactsList = document.getElementById('contactsList');
    contactsList.innerHTML = '<p class="loading">Loading contacts...</p>';
    
    try {
        const response = await fetch('/api/admin/contacts');
        const data = await response.json();
        
        document.getElementById('totalContacts').textContent = data.contacts.length;
        
        if (data.contacts.length === 0) {
            contactsList.innerHTML = '<p class="no-contacts">No contact requests yet.</p>';
            return;
        }
        
        contactsList.innerHTML = data.contacts.map(contact => `
            <div class="contact-card">
                <div class="contact-header">
                    <div class="contact-info">
                        <h3>${contact.name}</h3>
                        <div class="contact-meta">
                            <span>📧 ${contact.email}</span>
                            ${contact.phone ? `<span>📱 ${contact.phone}</span>` : ''}
                            ${contact.organization ? `<span>🏢 ${contact.organization}</span>` : ''}
                        </div>
                        ${contact.category ? `<span class="category-badge">${contact.category}</span>` : ''}
                    </div>
                    <div class="contact-actions">
                        <button class="btn-delete" onclick="deleteContact(${contact.id})">Delete</button>
                    </div>
                </div>
                <div class="contact-message">
                    <strong>Message:</strong>
                    <p>${contact.message}</p>
                </div>
                <div class="timestamp">
                    Received: ${new Date(contact.created_at).toLocaleString()}
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading contacts:', error);
        contactsList.innerHTML = '<p class="loading">Error loading contacts. Please try again.</p>';
    }
}

async function deleteContact(id) {
    if (!confirm('Are you sure you want to delete this contact request?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/contacts/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadContacts();
        } else {
            alert('Failed to delete contact request');
        }
    } catch (error) {
        console.error('Error deleting contact:', error);
        alert('Error deleting contact request');
    }
}

// ===== IRC MEDIA MANAGEMENT =====

const modal = document.getElementById('mediaModal');
const addMediaBtn = document.getElementById('addMediaBtn');
const closeBtn = document.querySelector('.close');
const cancelBtn = document.getElementById('cancelBtn');
const mediaForm = document.getElementById('mediaForm');
let editingMediaId = null;

// Modal controls
addMediaBtn.addEventListener('click', () => {
    openModal();
});

closeBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

function openModal(media = null) {
    modal.style.display = 'block';
    
    if (media) {
        // Edit mode
        editingMediaId = media.id;
        document.getElementById('modalTitle').textContent = 'Edit IRC Media';
        document.getElementById('mediaId').value = media.id;
        document.getElementById('mediaTitle').value = media.title;
        document.getElementById('mediaDescription').value = media.description || '';
        document.getElementById('mediaType').value = media.media_type;
        document.getElementById('mediaCategory').value = media.category;
        document.getElementById('mediaUrl').value = media.media_url || '';
        document.getElementById('mediaTags').value = media.tags || '';
        document.getElementById('eventDate').value = media.event_date || '';
    } else {
        // Add mode
        editingMediaId = null;
        document.getElementById('modalTitle').textContent = 'Add IRC Media';
        mediaForm.reset();
    }
}

function closeModal() {
    modal.style.display = 'none';
    mediaForm.reset();
    editingMediaId = null;
}

// Media form submission
mediaForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        title: document.getElementById('mediaTitle').value,
        description: document.getElementById('mediaDescription').value,
        media_type: document.getElementById('mediaType').value,
        media_url: document.getElementById('mediaUrl').value,
        category: document.getElementById('mediaCategory').value,
        tags: document.getElementById('mediaTags').value,
        event_date: document.getElementById('eventDate').value
    };
    
    try {
        const url = editingMediaId 
            ? `/api/admin/irc-media/${editingMediaId}`
            : '/api/admin/irc-media';
        
        const method = editingMediaId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            closeModal();
            loadMedia();
        } else {
            alert(result.error || 'Failed to save media item');
        }
    } catch (error) {
        console.error('Error saving media:', error);
        alert('Error saving media item');
    }
});

async function loadMedia() {
    const mediaList = document.getElementById('mediaList');
    mediaList.innerHTML = '<p class="loading">Loading media...</p>';
    
    try {
        const response = await fetch('/api/irc-media');
        const data = await response.json();
        
        document.getElementById('totalMedia').textContent = data.media.length;
        
        if (data.media.length === 0) {
            mediaList.innerHTML = '<p class="no-contacts">No media items yet. Click "Add Media" to create one.</p>';
            return;
        }
        
        mediaList.innerHTML = data.media.map(media => `
            <div class="media-card">
                <h3>${media.title}</h3>
                ${media.description ? `<p>${media.description}</p>` : ''}
                
                <div class="media-meta">
                    <span class="media-badge">${media.media_type}</span>
                    <span class="media-badge">${media.category}</span>
                    ${media.event_date ? `<span class="media-badge">${new Date(media.event_date).toLocaleDateString()}</span>` : ''}
                </div>
                
                ${media.tags ? `<div class="media-tags">🏷️ ${media.tags}</div>` : ''}
                ${media.media_url ? `<div class="media-tags">🔗 <a href="${media.media_url}" target="_blank">View Media</a></div>` : ''}
                
                <div class="media-actions">
                    <button class="btn-edit" onclick='editMedia(${JSON.stringify(media)})'>Edit</button>
                    <button class="btn-delete" onclick="deleteMedia(${media.id})">Delete</button>
                </div>
                
                <div class="timestamp">
                    Created: ${new Date(media.created_at).toLocaleString()}
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading media:', error);
        mediaList.innerHTML = '<p class="loading">Error loading media. Please try again.</p>';
    }
}

function editMedia(media) {
    openModal(media);
}

async function deleteMedia(id) {
    if (!confirm('Are you sure you want to delete this media item?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/irc-media/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadMedia();
        } else {
            alert('Failed to delete media item');
        }
    } catch (error) {
        console.error('Error deleting media:', error);
        alert('Error deleting media item');
    }
}
