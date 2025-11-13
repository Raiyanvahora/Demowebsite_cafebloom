(function(){
  const $ = (sel, ctx=document) => ctx.querySelector(sel);
  const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

  // Dynamic year
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav toggle
  const toggle = $('.site-header__toggle');
  const nav = $('#site-nav');
  if (toggle && nav) {
    const open = () => { nav.classList.add('site-nav--open'); toggle.setAttribute('aria-expanded','true'); };
    const close = () => { nav.classList.remove('site-nav--open'); toggle.setAttribute('aria-expanded','false'); };
    toggle.addEventListener('click', () => nav.classList.contains('site-nav--open') ? close() : open());
    $$('a', nav).forEach(a => a.addEventListener('click', close));
  }

  // Smooth scroll for hash links
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id && id.length > 1 ? $(id) : null;
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // IntersectionObserver for reveal
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  $$('.reveal-on-scroll').forEach(el => observer.observe(el));

  // Lightbox
  const lbOverlay = $('[data-lightbox-overlay]');
  const lbImg = $('.lightbox__img');
  const lbClose = $('[data-lightbox-close]');
  const openLightbox = (src, alt='') => {
    if (!lbOverlay || !lbImg) return;
    lbImg.src = src; lbImg.alt = alt;
    lbOverlay.classList.add('lightbox--open');
    lbOverlay.setAttribute('aria-hidden','false');
  };
  const closeLightbox = () => {
    if (!lbOverlay) return;
    lbOverlay.classList.remove('lightbox--open');
    lbOverlay.setAttribute('aria-hidden','true');
    if (lbImg) { lbImg.src = ''; lbImg.alt = ''; }
  };
  if (lbOverlay) {
    lbOverlay.addEventListener('click', (e) => { if (e.target === lbOverlay) closeLightbox(); });
  }
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  $$('[data-lightbox] a').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const img = $('img', link);
      openLightbox(link.getAttribute('href') || img?.src, img?.alt || '');
    });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  // Reviews slider
  const reviews = $('[data-reviews]');
  if (reviews) {
    const track = $('.reviews__track', reviews);
    const items = $$('.reviews__item', track);
    let index = 0;
    const update = () => { track.style.transform = `translateX(${-index*100}%)`; track.style.transition = 'transform 300ms ease'; };
    const prev = $('.reviews__control--prev', reviews);
    const next = $('.reviews__control--next', reviews);
    if (prev) prev.addEventListener('click', () => { index = (index - 1 + items.length) % items.length; update(); });
    if (next) next.addEventListener('click', () => { index = (index + 1) % items.length; update(); });
  }

  // Menu filters (tabs/chips)
  const filterButtons = $$('[data-filter]');
  if (filterButtons.length) {
    const items = $$('.menu-item');
    const setActive = (btn) => {
      filterButtons.forEach(b => b.setAttribute('aria-selected', 'false'));
      btn.setAttribute('aria-selected', 'true');
    };
    const applyFilter = (type) => {
      items.forEach(item => {
        const show = type === 'all' || item.getAttribute('data-type') === type;
        item.style.display = show ? '' : 'none';
      });
    };
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        setActive(btn);
        applyFilter(btn.getAttribute('data-filter') || 'all');
      });
    });
    // initial
    applyFilter('all');
  }

  // Simple toast
  const toastEl = $('.toast');
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    setTimeout(() => { toastEl.hidden = true; }, 2200);
  }

  // Contact form validation
  const form = $('form[data-contact]');
  if (form) {
    form.addEventListener('submit', (e) => {
      const name = form.querySelector('[name="name"]');
      const email = form.querySelector('[name="email"]');
      const message = form.querySelector('[name="message"]');
      let valid = true;
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!name || !name.value.trim()) valid = false;
      if (!email || !emailRe.test(email.value.trim())) valid = false;
      if (!message || !message.value.trim()) valid = false;
      if (!valid) { e.preventDefault(); showToast('Please fill out all required fields.'); }
      else { e.preventDefault(); showToast('Message sent! Thank you.'); form.reset(); }
    });
  }

  // Copy-to-clipboard for address
  $$('[data-copy]').forEach(el => {
    el.addEventListener('click', async () => {
      const text = el.getAttribute('data-copy');
      if (!text) return;
      try { await navigator.clipboard.writeText(text); showToast('Copied to clipboard'); } catch {}
    });
  });

  // Slideshow
  const slideshow = $('[data-slideshow]');
  if (slideshow) {
    const track = $('.slideshow__track', slideshow);
    const slides = $$('.slideshow__slide', track);
    const indicators = $$('.slideshow__indicator', slideshow);
    const prev = $('.slideshow__control--prev', slideshow);
    const next = $('.slideshow__control--next', slideshow);
    let currentIndex = 0;
    let autoplayInterval = null;

    const goToSlide = (index) => {
      currentIndex = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
      track.style.transition = 'transform 500ms ease';
      indicators.forEach((ind, i) => {
        ind.classList.toggle('active', i === currentIndex);
      });
    };

    const startAutoplay = () => {
      autoplayInterval = setInterval(() => {
        goToSlide(currentIndex + 1);
      }, 5000);
    };

    const stopAutoplay = () => {
      if (autoplayInterval) {
        clearInterval(autoplayInterval);
        autoplayInterval = null;
      }
    };

    if (prev) prev.addEventListener('click', () => { stopAutoplay(); goToSlide(currentIndex - 1); startAutoplay(); });
    if (next) next.addEventListener('click', () => { stopAutoplay(); goToSlide(currentIndex + 1); startAutoplay(); });
    
    indicators.forEach((ind, i) => {
      ind.addEventListener('click', () => { stopAutoplay(); goToSlide(i); startAutoplay(); });
    });

    // Initialize
    goToSlide(0);
    startAutoplay();

    // Pause on hover
    slideshow.addEventListener('mouseenter', stopAutoplay);
    slideshow.addEventListener('mouseleave', startAutoplay);
  }

  // Newsletter form
  const newsletterForm = $('[data-newsletter]');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterForm.querySelector('input[type="email"]');
      if (email && email.value) {
        showToast('Thanks for subscribing!');
        email.value = '';
      }
    });
  }
})();
