/* =========================================
   LEO CLUB OF CUMILLA VICTORIANS
   Main JavaScript
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---- Navbar Scroll Effect ---- */
  const navbar = document.querySelector('.navbar');
  const scrollTopBtn = document.querySelector('.scroll-top');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar?.classList.add('scrolled');
      scrollTopBtn?.classList.add('visible');
    } else {
      navbar?.classList.remove('scrolled');
      scrollTopBtn?.classList.remove('visible');
    }
  });

  /* ---- Scroll To Top ---- */
  scrollTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---- Mobile Hamburger ---- */
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navMenu?.classList.toggle('open');
  });
  document.querySelectorAll('.nav-link').forEach(l => {
    l.addEventListener('click', () => {
      hamburger?.classList.remove('open');
      navMenu?.classList.remove('open');
    });
  });

  /* ---- Intersection Observer (Fade In Animations) ---- */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.fade-in, .slide-left, .slide-right').forEach(el => observer.observe(el));

  /* ---- Counter Animation ---- */
  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting && !e.target.dataset.counted) {
        e.target.dataset.counted = 'true';
        const target = parseInt(e.target.dataset.count);
        const suffix = e.target.dataset.suffix || '';
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        const timer = setInterval(() => {
          current += step;
          if (current >= target) { current = target; clearInterval(timer); }
          e.target.textContent = Math.floor(current).toLocaleString() + suffix;
        }, 16);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  /* ---- Active Nav Link ---- */
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('href') === path) link.classList.add('active');
  });

  /* ---- Blood Group Button Toggle ---- */
  document.querySelectorAll('.blood-group-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.blood-group-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      const select = document.getElementById('bloodGroupSelect');
      if (select) select.value = btn.dataset.group;
    });
  });

  /* ---- Tab System ---- */
  document.querySelectorAll('[data-tab-trigger]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const group = trigger.dataset.tabGroup;
      const target = trigger.dataset.tabTrigger;
      document.querySelectorAll(`[data-tab-group="${group}"] [data-tab-trigger]`).forEach(t => t.classList.remove('active'));
      document.querySelectorAll(`[data-tab-panel][data-tab-group="${group}"]`).forEach(p => p.classList.add('hidden'));
      trigger.classList.add('active');
      const panel = document.querySelector(`[data-tab-panel="${target}"][data-tab-group="${group}"]`);
      if (panel) panel.classList.remove('hidden');
    });
  });

  /* ---- Modal System ---- */
  document.querySelectorAll('[data-modal-open]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = document.getElementById(btn.dataset.modalOpen);
      if (modal) { modal.classList.add('modal-open'); document.body.style.overflow = 'hidden'; }
    });
  });
  document.querySelectorAll('[data-modal-close], .modal-backdrop').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target === el) {
        document.querySelectorAll('.modal').forEach(m => m.classList.remove('modal-open'));
        document.body.style.overflow = '';
      }
    });
  });

  /* ---- Form Validation ---- */
  document.querySelectorAll('form[data-validate]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll('[required]').forEach(input => {
        if (!input.value.trim()) {
          valid = false;
          input.style.borderColor = '#DC3545';
          setTimeout(() => input.style.borderColor = '', 2000);
        }
      });
      if (valid) {
        const btn = form.querySelector('[type="submit"]');
        if (btn) {
          const orig = btn.textContent;
          btn.textContent = '✓ Submitted!';
          btn.style.background = '#28A745';
          setTimeout(() => { btn.textContent = orig; btn.style.background = ''; }, 3000);
        }
      }
    });
  });

  /* ---- Smooth Scroll for Anchor Links ---- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---- Ticker / Notice Board Animation ---- */
  const ticker = document.querySelector('.notice-text');
  if (ticker) {
    // Clone for seamless loop
    ticker.innerHTML = ticker.innerHTML + '&nbsp;&nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;&nbsp;' + ticker.innerHTML;
  }

  /* ---- Admin Sidebar Toggle ---- */
  const adminToggle = document.querySelector('.admin-sidebar-toggle');
  const adminSidebar = document.querySelector('.admin-sidebar');
  adminToggle?.addEventListener('click', () => adminSidebar?.classList.toggle('open'));

  console.log('%c 🦁 Leo Club of Cumilla Victorians ', 'background:#002D62; color:#FFC82E; font-size:14px; font-weight:bold; padding:8px 16px; border-radius:4px;');
  console.log('%c Leadership · Experience · Opportunity ', 'color:#002D62; font-size:11px; font-style:italic;');
});
