// ── Mobile Nav Toggle ──
const toggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');

if (toggle && navLinks) {
  toggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    toggle.classList.toggle('active');
  });
  // Close on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

// ── Navbar scroll shadow ──
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar.style.boxShadow = window.scrollY > 20
    ? '0 4px 30px rgba(0,0,0,0.5)'
    : 'none';
});

// ── Scroll reveal for book cards ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, i * 120);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.book-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(40px)';
  card.style.transition = 'opacity 0.6s ease, transform 0.6s ease, border-color 0.35s ease, box-shadow 0.35s ease';
  observer.observe(card);
});

// ── PWA Installation Prompt ──
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  console.log('Install prompt available');
});

window.addEventListener('appinstalled', () => {
  console.log('🎉 App installed successfully!');
  deferredPrompt = null;
});

// ── Service Worker Registration ──
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => console.log('✅ Service Worker registered'))
      .catch(err => console.warn('❌ Service Worker failed:', err));
  });
}

// ── Hide Address Bar on Scroll (Android Chrome) ──
let lastScrollTop = 0;
window.addEventListener('scroll', () => {
  let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  // Mobile browsers auto-hide URL bar on scroll down
  if (scrollTop > lastScrollTop + 5) {
    // Scrolling down - browser will auto-hide
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'auto';
  }
  lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
}, false);