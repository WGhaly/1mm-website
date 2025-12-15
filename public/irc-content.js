// IRC Content Page JavaScript

let allMediaItems = [];

document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    loadMediaContent();
});

// ========================================
// Navigation Toggle
// ========================================
function initNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            }
        });
    }
}

// ========================================
// Load Media Content from Database
// ========================================
async function loadMediaContent() {
    const mediaGrid = document.getElementById('mediaGrid');
    
    try {
        const response = await fetch('/api/irc-media');
        const result = await response.json();
        const data = result.media || [];
        
        if (data.length === 0) {
            mediaGrid.innerHTML = '<div class="no-content"><p>No content available yet. Please add media through the admin panel.</p></div>';
            return;
        }
        
        allMediaItems = data;
        renderMediaItems(data);
        initFilters();
        
    } catch (error) {
        console.error('Error loading media:', error);
        mediaGrid.innerHTML = '<div class="error-message"><p>Error loading content. Please try again later.</p></div>';
    }
}

// ========================================
// Render Media Items
// ========================================
function renderMediaItems(items) {
    const mediaGrid = document.getElementById('mediaGrid');
    mediaGrid.innerHTML = '';
    
    items.forEach(item => {
        const gridItem = createMediaCard(item);
        mediaGrid.appendChild(gridItem);
    });
}

// ========================================
// Create Media Card
// ========================================
function createMediaCard(item) {
    const div = document.createElement('div');
    div.className = 'grid-item';
    div.setAttribute('data-category', item.category || '');
    
    const mediaType = item.media_type || 'image';
    const isVideo = mediaType === 'video';
    
    // Format date
    const eventDate = item.event_date ? new Date(item.event_date).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    }) : '';
    
    // Create media element
    let mediaHTML = '';
    if (item.media_url) {
        if (isVideo) {
            // Check if it's a YouTube URL
            if (item.media_url.includes('youtube.com') || item.media_url.includes('youtu.be')) {
                const videoId = extractYouTubeId(item.media_url);
                mediaHTML = `
                    <div class="grid-item-media">
                        <iframe 
                            src="https://www.youtube.com/embed/${videoId}" 
                            frameborder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowfullscreen>
                        </iframe>
                    </div>
                `;
            } else {
                mediaHTML = `
                    <div class="grid-item-media">
                        <video controls>
                            <source src="${item.media_url}" type="video/mp4">
                            Your browser does not support the video tag.
                        </video>
                    </div>
                `;
            }
        } else {
            mediaHTML = `
                <div class="grid-item-media">
                    <img src="${item.media_url}" alt="${item.title}" onerror="this.parentElement.innerHTML='<div class=\\'media-placeholder media-image\\'><svg width=\\'80\\' height=\\'80\\' viewBox=\\'0 0 80 80\\' fill=\\'none\\'><rect x=\\'10\\' y=\\'15\\' width=\\'60\\' height=\\'50\\' rx=\\'4\\' stroke=\\'currentColor\\' stroke-width=\\'2\\'/><circle cx=\\'28\\' cy=\\'32\\' r=\\'6\\' stroke=\\'currentColor\\' stroke-width=\\'2\\'/><path d=\\'M10 55L25 40L35 50L50 35L70 55\\' stroke=\\'currentColor\\' stroke-width=\\'2\\' stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\'/></svg><p>Image not available</p></div>'">
                </div>
            `;
        }
    } else {
        // Placeholder
        const icon = isVideo ? 
            '<svg width="80" height="80" viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="30" stroke="currentColor" stroke-width="2"/><path d="M32 28L52 40L32 52V28Z" fill="currentColor"/></svg>' :
            '<svg width="80" height="80" viewBox="0 0 80 80" fill="none"><rect x="10" y="15" width="60" height="50" rx="4" stroke="currentColor" stroke-width="2"/><circle cx="28" cy="32" r="6" stroke="currentColor" stroke-width="2"/><path d="M10 55L25 40L35 50L50 35L70 55" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        
        mediaHTML = `
            <div class="grid-item-media">
                <div class="media-placeholder media-${mediaType}">
                    ${icon}
                    <p>${mediaType.charAt(0).toUpperCase() + mediaType.slice(1)} placeholder</p>
                </div>
            </div>
        `;
    }
    
    div.innerHTML = `
        ${mediaHTML}
        <div class="grid-item-content">
            <span class="item-category">${formatCategory(item.category)}</span>
            <h3>${item.title}</h3>
            <p>${item.description || ''}</p>
            ${eventDate ? `<span class="item-date">${eventDate}</span>` : ''}
        </div>
    `;
    
    return div;
}

// ========================================
// Helper Functions
// ========================================
function extractYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

function formatCategory(category) {
    if (!category) return 'General';
    return category.charAt(0).toUpperCase() + category.slice(1);
}

// ========================================
// Content Filtering
// ========================================
function initFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Update active button
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Filter items
            if (filter === 'all') {
                renderMediaItems(allMediaItems);
            } else {
                const filtered = allMediaItems.filter(item => {
                    const category = item.category || '';
                    return category.includes(filter);
                });
                renderMediaItems(filtered);
            }
        });
    });
}

// Add CSS animation for fade in
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);
