// ========================================
// 1MM Website - Modern JavaScript
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all libraries and components
    initParticles();
    initAOS();
    initCounters();
    initNavigation();
    initContactForm();
    initCarousel();
});

// ========================================
// Initialize Particles.js
// ========================================
function initParticles() {
    if (typeof particlesJS !== 'undefined') {
        particlesJS('particles-js', {
            particles: {
                number: {
                    value: 80,
                    density: {
                        enable: true,
                        value_area: 800
                    }
                },
                color: {
                    value: '#007FFF'
                },
                shape: {
                    type: 'circle'
                },
                opacity: {
                    value: 0.5,
                    random: true,
                    anim: {
                        enable: true,
                        speed: 1,
                        opacity_min: 0.2,
                        sync: false
                    }
                },
                size: {
                    value: 3,
                    random: true,
                    anim: {
                        enable: true,
                        speed: 2,
                        size_min: 0.1,
                        sync: false
                    }
                },
                line_linked: {
                    enable: true,
                    distance: 150,
                    color: '#007FFF',
                    opacity: 0.3,
                    width: 1
                },
                move: {
                    enable: true,
                    speed: 2,
                    direction: 'none',
                    random: false,
                    straight: false,
                    out_mode: 'out',
                    bounce: false
                }
            },
            interactivity: {
                detect_on: 'canvas',
                events: {
                    onhover: {
                        enable: true,
                        mode: 'grab'
                    },
                    onclick: {
                        enable: true,
                        mode: 'push'
                    },
                    resize: true
                },
                modes: {
                    grab: {
                        distance: 140,
                        line_linked: {
                            opacity: 0.5
                        }
                    },
                    push: {
                        particles_nb: 4
                    }
                }
            },
            retina_detect: true
        });
    }
}

// ========================================
// Initialize AOS (Animate On Scroll)
// ========================================
function initAOS() {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-out-cubic',
            once: true,
            offset: 100,
            anchorPlacement: 'top-bottom'
        });
    }
}

// ========================================
// Animated Stats Counter
// ========================================
function initCounters() {
    const animateCounter = (element) => {
        const target = parseInt(element.getAttribute('data-count'));
        const suffix = element.textContent.replace(/[0-9,+]/g, '');
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        
        const updateCounter = () => {
            current += step;
            if (current < target) {
                element.textContent = Math.floor(current).toLocaleString() + suffix;
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target.toLocaleString() + suffix;
            }
        };
        
        updateCounter();
    };
    
    // Trigger counter animation when visible
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counters = entry.target.querySelectorAll('[data-count]');
                counters.forEach(counter => animateCounter(counter));
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    const statsSection = document.querySelector('.hero-stats');
    if (statsSection) {
        counterObserver.observe(statsSection);
    }
}

// ========================================
// Navigation
// ========================================
function initNavigation() {
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const navHeight = document.querySelector('.nav-modern').offsetHeight;
                const targetPosition = target.offsetTop - navHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Navbar scroll effect
    let lastScroll = 0;
    const nav = document.querySelector('.nav-modern');
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            nav.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
        } else {
            nav.style.boxShadow = 'none';
        }
        
        lastScroll = currentScroll;
    });
    
    // Mobile menu toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
        
        // Close menu when clicking a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });
    }
}

// ========================================
// Contact Form Handler
// ========================================
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    const formMessage = document.querySelector('.form-message-modern');
    
    if (contactForm && formMessage) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get submit button
            const submitBtn = contactForm.querySelector('.btn-submit-modern');
            const originalText = submitBtn.innerHTML;
            
            // Disable button and show loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>Sending...</span>';
            submitBtn.style.opacity = '0.7';
            
            // Get form data
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                organization: document.getElementById('organization').value,
                category: document.getElementById('category').value,
                message: document.getElementById('message').value
            };
            
            try {
                // Submit to API
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });
                
                const result = await response.json();
                
                if (response.ok) {
                    // Show success message
                    formMessage.textContent = result.message || 'Thank you! Your message has been sent successfully.';
                    formMessage.className = 'form-message-modern success';
                    
                    // Reset form
                    contactForm.reset();
                    
                    // Success animation
                    submitBtn.innerHTML = '✓ Sent Successfully!';
                    submitBtn.style.background = '#28a745';
                    
                    // Hide message and reset button after 5 seconds
                    setTimeout(() => {
                        formMessage.style.display = 'none';
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = originalText;
                        submitBtn.style.opacity = '1';
                        submitBtn.style.background = '';
                        formMessage.className = 'form-message-modern';
                    }, 5000);
                } else {
                    // Show error message
                    formMessage.textContent = result.error || 'Failed to submit form. Please try again.';
                    formMessage.className = 'form-message-modern error';
                    
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalText;
                    submitBtn.style.opacity = '1';
                    
                    // Hide error after 5 seconds
                    setTimeout(() => {
                        formMessage.style.display = 'none';
                        formMessage.className = 'form-message-modern';
                    }, 5000);
                }
            } catch (error) {
                console.error('Error submitting form:', error);
                formMessage.textContent = 'An error occurred. Please try again later.';
                formMessage.className = 'form-message-modern error';
                
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
                submitBtn.style.opacity = '1';
                
                // Hide error after 5 seconds
                setTimeout(() => {
                    formMessage.style.display = 'none';
                    formMessage.className = 'form-message-modern';
                }, 5000);
            }
        });
    }
}

// ========================================
// Initialize IRC Media Carousel
// ========================================
async function initCarousel() {
    // Load media content from database
    await loadCarouselContent();
    
    // Initialize Swiper after content is loaded
    if (typeof Swiper !== 'undefined') {
        const swiper = new Swiper('.irc-media-carousel', {
            slidesPerView: 1,
            spaceBetween: 30,
            loop: true,
            autoplay: {
                delay: 4000,
                disableOnInteraction: false,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev',
            },
            breakpoints: {
                640: {
                    slidesPerView: 2,
                    spaceBetween: 24,
                },
                1024: {
                    slidesPerView: 3,
                    spaceBetween: 32,
                },
            }
        });
    }
}

// ========================================
// Load Carousel Content from Database
// ========================================
async function loadCarouselContent() {
    const carouselContent = document.getElementById('carouselContent');
    
    if (!carouselContent) return;
    
    try {
        const response = await fetch('/api/irc-media');
        const result = await response.json();
        const data = result.media || [];
        
        if (data.length === 0) {
            // Show placeholder if no content
            carouselContent.innerHTML = `
                <div class="swiper-slide">
                    <div class="media-card">
                        <div class="media-placeholder media-image">
                            <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                                <rect x="10" y="15" width="60" height="50" rx="4" stroke="currentColor" stroke-width="2"/>
                                <circle cx="28" cy="32" r="6" stroke="currentColor" stroke-width="2"/>
                                <path d="M10 55L25 40L35 50L50 35L70 55" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                            <p>No media yet</p>
                        </div>
                        <div class="media-caption">
                            <h4>Coming Soon</h4>
                            <p>Media content will appear here</p>
                        </div>
                    </div>
                </div>
            `;
            return;
        }
        
        // Create slides from database content (limit to 10 for carousel)
        const carouselItems = data.slice(0, 10);
        carouselContent.innerHTML = carouselItems.map(item => createCarouselSlide(item)).join('');
        
    } catch (error) {
        console.error('Error loading carousel content:', error);
        // Show error placeholder
        carouselContent.innerHTML = `
            <div class="swiper-slide">
                <div class="media-card">
                    <div class="media-placeholder media-image">
                        <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                            <rect x="10" y="15" width="60" height="50" rx="4" stroke="currentColor" stroke-width="2"/>
                            <circle cx="28" cy="32" r="6" stroke="currentColor" stroke-width="2"/>
                            <path d="M10 55L25 40L35 50L50 35L70 55" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                        <p>Error loading media</p>
                    </div>
                    <div class="media-caption">
                        <h4>Error</h4>
                        <p>Unable to load content</p>
                    </div>
                </div>
            </div>
        `;
    }
}

// ========================================
// Create Carousel Slide
// ========================================
function createCarouselSlide(item) {
    const mediaType = item.media_type || 'image';
    const isVideo = mediaType === 'video';
    
    let mediaHTML = '';
    
    if (item.media_url) {
        if (isVideo) {
            // Check if it's a YouTube URL
            if (item.media_url.includes('youtube.com') || item.media_url.includes('youtu.be')) {
                const videoId = extractYouTubeId(item.media_url);
                mediaHTML = `
                    <iframe 
                        src="https://www.youtube.com/embed/${videoId}" 
                        frameborder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowfullscreen
                        style="width: 100%; height: 100%; object-fit: cover;">
                    </iframe>
                `;
            } else {
                mediaHTML = `
                    <video controls style="width: 100%; height: 100%; object-fit: cover;">
                        <source src="${item.media_url}" type="video/mp4">
                        Your browser does not support the video tag.
                    </video>
                `;
            }
        } else {
            mediaHTML = `
                <img src="${item.media_url}" alt="${item.title}" 
                     style="width: 100%; height: 100%; object-fit: cover;"
                     onerror="this.parentElement.innerHTML='<div class=\\'media-placeholder media-image\\'><svg width=\\'80\\' height=\\'80\\' viewBox=\\'0 0 80 80\\' fill=\\'none\\'><rect x=\\'10\\' y=\\'15\\' width=\\'60\\' height=\\'50\\' rx=\\'4\\' stroke=\\'currentColor\\' stroke-width=\\'2\\'/><circle cx=\\'28\\' cy=\\'32\\' r=\\'6\\' stroke=\\'currentColor\\' stroke-width=\\'2\\'/><path d=\\'M10 55L25 40L35 50L50 35L70 55\\' stroke=\\'currentColor\\' stroke-width=\\'2\\' stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\'/></svg><p>Image not available</p></div>'">
            `;
        }
    } else {
        // Placeholder
        const icon = isVideo ? 
            '<svg width="80" height="80" viewBox="0 0 80 80" fill="none"><circle cx="40" cy="40" r="30" stroke="currentColor" stroke-width="2"/><path d="M32 28L52 40L32 52V28Z" fill="currentColor"/></svg>' :
            '<svg width="80" height="80" viewBox="0 0 80 80" fill="none"><rect x="10" y="15" width="60" height="50" rx="4" stroke="currentColor" stroke-width="2"/><circle cx="28" cy="32" r="6" stroke="currentColor" stroke-width="2"/><path d="M10 55L25 40L35 50L50 35L70 55" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        
        mediaHTML = `
            <div class="media-placeholder media-${mediaType}">
                ${icon}
                <p>${mediaType.charAt(0).toUpperCase() + mediaType.slice(1)} placeholder</p>
            </div>
        `;
    }
    
    // Truncate description for carousel
    const shortDesc = item.description ? 
        (item.description.length > 60 ? item.description.substring(0, 60) + '...' : item.description) : 
        'View details in gallery';
    
    return `
        <div class="swiper-slide">
            <div class="media-card">
                ${mediaHTML}
                <div class="media-caption">
                    <h4>${item.title}</h4>
                    <p>${shortDesc}</p>
                </div>
            </div>
        </div>
    `;
}

// ========================================
// Extract YouTube Video ID
// ========================================
function extractYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

// ========================================
// Utility: Throttle function for performance
// ========================================
function throttle(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
