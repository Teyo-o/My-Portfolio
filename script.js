

'use strict';


const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileLinks = document.querySelectorAll('.mobile-link');

function closeMobileMenu() {
  hamburger.classList.remove('open');
  mobileMenu.classList.remove('open');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

mobileLinks.forEach(link => link.addEventListener('click', closeMobileMenu));


function setPortraitSrc(src) {
  ['heroPhoto', 'aboutPhoto'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.src = src;
  });
}


const testImg = new Image();
testImg.src = 'theo.png';
testImg.onload = () => setPortraitSrc('theo.png');
testImg.onerror = () => {

  const svg = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'
    width='400' height='400' viewBox='0 0 400 400'>
    <rect width='400' height='400' fill='%23EDEAE4'/>
    <text x='200' y='230' text-anchor='middle'
      font-family='Georgia,serif' font-size='120' fill='%23C8572A'>TT</text>
  </svg>`;
  setPortraitSrc(svg);
};

const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealEls.forEach(el => revealObserver.observe(el));


const cardEls = document.querySelectorAll(
  '.project-card, .skill-group, .contact-item, .about-stats .stat'
);

const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = `${i * 0.08}s`;
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'none';
      cardObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

cardEls.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity .6s ease, transform .6s ease';
  cardObserver.observe(el);
});

const WORKER_URL = 'https://theo-contact.YOUR_SUBDOMAIN.workers.dev';

const contactForm = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const formStatus = document.getElementById('formStatus');

function showStatus(msg, type) {
  formStatus.textContent = msg;
  formStatus.className = `form-status ${type}`;
}

function validateField(field) {
  const val = field.value.trim();
  if (!val) { field.classList.add('error'); return false; }
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    field.classList.add('error'); return false;
  }
  field.classList.remove('error');
  return true;
}

contactForm.querySelectorAll('input, textarea').forEach(field => {
  field.addEventListener('blur', () => validateField(field));
  field.addEventListener('input', () => {
    if (field.classList.contains('error')) validateField(field);
  });
});

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const fields = [...contactForm.querySelectorAll('input, textarea')];
  const allValid = fields.map(validateField).every(Boolean);
  if (!allValid) {
    showStatus('Please fill in all required fields correctly.', 'error');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending…';
  showStatus('', '');

  const data = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    subject: document.getElementById('subject').value.trim(),
    message: document.getElementById('message').value.trim(),
  };

  try {
    const res = await fetch(WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (res.ok && result.success) {
      showStatus('✓ Message sent! I\'ll get back to you soon.', 'success');
      contactForm.reset();
    } else {
      throw new Error(result.error || 'Something went wrong.');
    }
  } catch (err) {
    showStatus(`${err.message} or email me directly at tablazontheo20@gmail.com`, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Message';
  }
});

const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navAnchors.forEach(a => {
        a.style.color = a.getAttribute('href') === `#${id}`
          ? 'var(--accent)'
          : '';
      });
    }
  });
}, { threshold: 0.5 });

sections.forEach(s => sectionObserver.observe(s));