import { validateEmail } from './lib/validation.js';

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ─── Mobile menu ────────────────────────────────────────
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');

  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('active');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // ─── Scroll: navbar, back-to-top, progress bar, dots ────
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('back-to-top');
  const scrollProgress = document.getElementById('scroll-progress');
  const sectionDots = document.querySelector('.section-dots');

  let ticking = false;
  const updateScroll = () => {
    const y = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (y / docHeight) * 100 : 0;

    navbar.classList.toggle('scrolled', y > 50);
    backToTop.classList.toggle('visible', y > 400);
    if (scrollProgress) scrollProgress.style.width = `${progress}%`;
    if (sectionDots) sectionDots.classList.toggle('visible', y > window.innerHeight * 0.6);

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateScroll);
      ticking = true;
    }
  }, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ─── Active nav link via IntersectionObserver ───────────
  const sections = document.querySelectorAll('section, header.hero');
  const navItems = document.querySelectorAll('.nav-links a');
  const dotItems = document.querySelectorAll('.section-dots .dot');

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const currentId = entry.target.id;
        navItems.forEach(item => {
          item.classList.toggle('active', item.getAttribute('href') === `#${currentId}`);
        });
        dotItems.forEach(item => {
          item.classList.toggle('active', item.getAttribute('href') === `#${currentId}`);
        });
      }
    });
  }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });

  sections.forEach(sec => navObserver.observe(sec));

  // ─── Entrance animations ────────────────────────────────
  const animObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.fade-in').forEach(el => animObserver.observe(el));

  // Expose para que publications.js pueda observar elementos dinámicos
  window.__animObserver = animObserver;

  // ─── Contadores animados (count-up) ─────────────────────
  const animateCounter = (el, target, duration = 1600) => {
    if (prefersReducedMotion) {
      el.textContent = target;
      return;
    }
    const start = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3); // easeOutCubic

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value = Math.floor(ease(progress) * target);
      el.textContent = value;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    };
    requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        if (!isNaN(target)) animateCounter(el, target);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

  // ─── Parallax sutil de la foto del hero ─────────────────
  const heroPhoto = document.querySelector('.hero-photo');
  if (heroPhoto && window.matchMedia('(min-width: 769px)').matches && !prefersReducedMotion) {
    let parallaxTicking = false;
    window.addEventListener('scroll', () => {
      if (!parallaxTicking) {
        requestAnimationFrame(() => {
          const y = window.scrollY;
          if (y < window.innerHeight) {
            heroPhoto.style.transform = `translateY(${y * 0.06}px) rotate(2deg)`;
          }
          parallaxTicking = false;
        });
        parallaxTicking = true;
      }
    }, { passive: true });
  }

  // ─── Form validation ────────────────────────────────────
  const contactForm = document.getElementById('contact-form');
  const emailInput = document.getElementById('email');
  const submitBtn = document.getElementById('submit-btn');
  const formSuccess = document.getElementById('form-success');

  if (contactForm) {
    contactForm.addEventListener('input', () => {
      const isValid = contactForm.checkValidity() && validateEmail(emailInput.value);
      submitBtn.disabled = !isValid;

      if (emailInput.value && !validateEmail(emailInput.value)) {
        emailInput.classList.add('invalid');
      } else {
        emailInput.classList.remove('invalid');
      }
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!submitBtn.disabled) {
        contactForm.style.display = 'none';
        formSuccess.style.display = 'block';
        // TODO @NEXUS: integrar Formspree o Netlify Forms
        // Ejemplo: action="https://formspree.io/f/YOUR_ID"
      }
    });
  }
});
