/* =============================================
   ROFI & ARSYA WEDDING - JAVASCRIPT
   With Firebase Database for Wishes
   ============================================= */

// =============================================
// Firebase Configuration
// =============================================
const firebaseConfig = {
    // Using a demo/public Firebase for testing
    // Replace with your own Firebase config for production
    apiKey: "AIzaSyDemo-PublicTestingKey",
    authDomain: "wedding-demo.firebaseapp.com",
    databaseURL: "https://wedding-demo-default-rtdb.firebaseio.com",
    projectId: "wedding-demo",
    storageBucket: "wedding-demo.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef123456"
};

// Initialize Firebase (will use localStorage as fallback if Firebase fails)
let database = null;
let useFirebase = false;

try {
    if (typeof firebase !== 'undefined') {
        firebase.initializeApp(firebaseConfig);
        database = firebase.database();
        useFirebase = true;
        console.log('Firebase initialized');
    }
} catch (error) {
    console.log('Firebase not available, using localStorage');
    useFirebase = false;
}

// =============================================
// DOM Elements
// =============================================
const cover = document.getElementById('cover');
const btnOpen = document.getElementById('btn-open');
const mainContent = document.getElementById('main-content');
const bottomNav = document.getElementById('bottom-nav');
const musicToggle = document.getElementById('music-toggle');
const musicIcon = document.getElementById('music-icon');
const bgMusic = document.getElementById('bg-music');

// =============================================
// Wedding Date
// =============================================
const weddingDate = new Date('February 14, 2026 09:00:00').getTime();

// =============================================
// Open Invitation
// =============================================
btnOpen.addEventListener('click', () => {
    cover.classList.add('hidden');
    mainContent.classList.add('show');
    bottomNav.classList.add('show');
    musicToggle.classList.add('show');

    // Play music
    bgMusic.play().catch(e => console.log('Autoplay blocked'));
    musicIcon.classList.remove('bx-volume-mute');
    musicIcon.classList.add('bx-volume-full');
    musicToggle.classList.add('playing');

    // Initialize AOS
    AOS.init({
        duration: 800,
        once: true,
        offset: 50
    });

    // Start petals animation
    createPetals();

    // Load wishes
    loadWishes();
});

// =============================================
// Countdown Timer
// =============================================
function updateCountdown() {
    const now = new Date().getTime();
    const distance = weddingDate - now;

    if (distance < 0) {
        document.getElementById('days').textContent = '00';
        document.getElementById('hours').textContent = '00';
        document.getElementById('minutes').textContent = '00';
        document.getElementById('seconds').textContent = '00';
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById('days').textContent = String(days).padStart(2, '0');
    document.getElementById('hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
}

updateCountdown();
setInterval(updateCountdown, 1000);

// =============================================
// Music Toggle
// =============================================
musicToggle.addEventListener('click', () => {
    if (bgMusic.paused) {
        bgMusic.play();
        musicIcon.classList.remove('bx-volume-mute');
        musicIcon.classList.add('bx-volume-full');
        musicToggle.classList.add('playing');
    } else {
        bgMusic.pause();
        musicIcon.classList.remove('bx-volume-full');
        musicIcon.classList.add('bx-volume-mute');
        musicToggle.classList.remove('playing');
    }
});

// =============================================
// Petals Animation
// =============================================
function createPetals() {
    const petalsContainer = document.getElementById('petals');

    setInterval(() => {
        const petal = document.createElement('div');
        petal.className = 'petal';
        petal.style.left = Math.random() * 100 + '%';
        petal.style.animationDuration = (Math.random() * 3 + 4) + 's';
        petal.style.width = (Math.random() * 10 + 10) + 'px';
        petal.style.height = petal.style.width;
        petal.style.opacity = Math.random() * 0.5 + 0.3;

        petalsContainer.appendChild(petal);

        setTimeout(() => {
            petal.remove();
        }, 7000);
    }, 500);
}

// =============================================
// Copy to Clipboard
// =============================================
function copyToClipboard(text, button) {
    navigator.clipboard.writeText(text).then(() => {
        button.classList.add('copied');
        const icon = button.querySelector('i');
        if (icon) {
            icon.classList.remove('bx-copy');
            icon.classList.add('bx-check');
        }

        showToast('Copied to clipboard!');

        setTimeout(() => {
            button.classList.remove('copied');
            if (icon) {
                icon.classList.remove('bx-check');
                icon.classList.add('bx-copy');
            }
        }, 2000);
    });
}

// =============================================
// Toast Notification
// =============================================
function showToast(message) {
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class='bx bx-check-circle'></i> ${message}`;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// =============================================
// RSVP Form
// =============================================
const rsvpForm = document.getElementById('rsvp-form');
rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('rsvp-name').value;
    const attendance = document.getElementById('rsvp-attendance').value;
    const guests = document.getElementById('rsvp-guests').value;

    const rsvpData = {
        name,
        attendance,
        guests,
        timestamp: new Date().toISOString()
    };

    // Save to database
    if (useFirebase && database) {
        database.ref('rsvp').push(rsvpData);
    } else {
        let rsvpList = JSON.parse(localStorage.getItem('wedding_rsvp_ra') || '[]');
        rsvpList.push(rsvpData);
        localStorage.setItem('wedding_rsvp_ra', JSON.stringify(rsvpList));
    }

    showToast('Thank you for your RSVP!');
    rsvpForm.reset();
});

// =============================================
// Wishes Database Functions
// =============================================
const wishForm = document.getElementById('wish-form');
const wishesList = document.getElementById('wishes-list');

// Load wishes from database
function loadWishes() {
    if (useFirebase && database) {
        // Load from Firebase
        database.ref('wishes').orderByChild('timestamp').limitToLast(50).on('value', (snapshot) => {
            const wishes = [];
            snapshot.forEach((child) => {
                wishes.push({ id: child.key, ...child.val() });
            });
            renderWishes(wishes.reverse());
        });
    } else {
        // Load from localStorage
        const wishes = JSON.parse(localStorage.getItem('wedding_wishes_ra') || '[]');

        // Add sample wishes if empty
        if (wishes.length === 0) {
            addSampleWishes();
        } else {
            renderWishes(wishes.reverse());
        }
    }
}

// Render wishes to DOM
function renderWishes(wishes) {
    wishesList.innerHTML = '';

    if (wishes.length === 0) {
        wishesList.innerHTML = '<p class="no-wishes">Be the first to send your wishes! 💕</p>';
        return;
    }

    wishes.forEach(wish => {
        const wishItem = createWishElement(wish);
        wishesList.appendChild(wishItem);
    });
}

// Create wish element
function createWishElement(wish) {
    const div = document.createElement('div');
    div.className = 'wish-item';

    const initial = wish.name.charAt(0).toUpperCase();
    const time = formatTime(wish.timestamp);

    div.innerHTML = `
        <div class="wish-header">
            <div class="wish-avatar">${initial}</div>
            <div class="wish-info">
                <div class="wish-name">${escapeHtml(wish.name)}</div>
                <div class="wish-time">${time}</div>
            </div>
        </div>
        <p class="wish-message">${escapeHtml(wish.message)}</p>
    `;

    return div;
}

// Submit wish
wishForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('wish-name').value;
    const message = document.getElementById('wish-message').value;

    const wishData = {
        name,
        message,
        timestamp: new Date().toISOString()
    };

    // Save to database
    if (useFirebase && database) {
        database.ref('wishes').push(wishData);
    } else {
        let wishes = JSON.parse(localStorage.getItem('wedding_wishes_ra') || '[]');
        wishes.push(wishData);
        localStorage.setItem('wedding_wishes_ra', JSON.stringify(wishes));
        renderWishes(wishes.reverse());
    }

    showToast('Thank you for your wishes! 💕');
    wishForm.reset();
});

// Add sample wishes
function addSampleWishes() {
    const samples = [
        {
            name: 'Dinda Safitri',
            message: 'Congratulations Rofi & Arsya! May your love story be filled with endless happiness and beautiful moments. Wishing you both a lifetime of love! 💕',
            timestamp: new Date(Date.now() - 3600000).toISOString()
        },
        {
            name: 'Rizky Pratama',
            message: 'Happy wedding day! May your journey together be blessed with love, laughter, and endless joy. Best wishes for both of you! 🎊',
            timestamp: new Date(Date.now() - 7200000).toISOString()
        },
        {
            name: 'Anisa Rahman',
            message: 'Two beautiful souls becoming one! Congratulations on finding your forever person. May your love grow stronger each day! ♥️',
            timestamp: new Date(Date.now() - 86400000).toISOString()
        }
    ];

    localStorage.setItem('wedding_wishes_ra', JSON.stringify(samples));
    renderWishes(samples.reverse());
}

// =============================================
// Utility Functions
// =============================================
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} hour ago`;

    return date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// =============================================
// Navigation
// =============================================
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.section');

navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = item.getAttribute('href');
        const targetEl = document.querySelector(targetId);

        if (targetEl) {
            window.scrollTo({
                top: targetEl.offsetTop - 20,
                behavior: 'smooth'
            });
        }
    });
});

// Update active nav on scroll
window.addEventListener('scroll', () => {
    let current = '';

    sections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 200) {
            current = section.getAttribute('id');
        }
    });

    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('href') === `#${current}`) {
            item.classList.add('active');
        }
    });
});

console.log('💒 Rofi & Arsya Wedding Invitation loaded!');
