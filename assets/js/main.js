// CGI Works — site interactions
(function () {
  // Sticky nav state
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => {
      if (window.scrollY > 60) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Mobile menu toggle
  const toggle = document.querySelector('.nav__menu-toggle');
  const menu = document.querySelector('.mobile-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => menu.classList.toggle('open'));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
  }

  // Scroll reveal
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
  }

  // Form (demo) — prevent default and show a thank-you state
  const form = document.querySelector('form.contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('.btn-submit');
      const original = btn.textContent;
      btn.textContent = 'Thank you — we’ll be in touch';
      btn.style.background = 'var(--accent)';
      btn.style.color = 'var(--bg)';
      btn.style.borderColor = 'var(--accent)';
      setTimeout(() => {
        form.reset();
        btn.textContent = original;
        btn.style.background = '';
        btn.style.color = '';
        btn.style.borderColor = '';
      }, 3200);
    });
  }

  // --- Boundary-style additions ---
  // nav colour: cream over full-bleed imagery, olive on light sections
  if (nav) {
    const media = '.hero, .slider, .cta, footer, .project-cover';
    const check = () => {
      const el = document.elementsFromPoint(window.innerWidth / 2, 12).find(e => !nav.contains(e));
      nav.classList.toggle('over-media', !!(el && el.closest(media)));
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
  }

  // fixed Contact tab + back-to-top
  if (!/contact\.html$/.test(location.pathname)) {
    const base = location.pathname.includes('/projects/') ? '../' : '';
    const tab = document.createElement('a');
    tab.className = 'ctab'; tab.href = base + 'contact.html'; tab.textContent = 'Contact';
    document.body.appendChild(tab);
  }
  const up = document.createElement('button');
  up.className = 'totop'; up.setAttribute('aria-label', 'Back to top'); up.innerHTML = '&uarr;';
  up.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(up);
  window.addEventListener('scroll', () => up.classList.toggle('show', window.scrollY > window.innerHeight * 0.6), { passive: true });

  // full-bleed project slider
  document.querySelectorAll('[data-slider]').forEach(root => {
    const slides = [...root.querySelectorAll('.slider__slide')];
    const t = root.querySelector('.slider__title'), m = root.querySelector('.slider__meta'),
          l = root.querySelector('[data-link]'), c = root.querySelector('[data-cur]');
    let i = 0;
    const go = n => {
      slides[i].classList.remove('on');
      i = (n + slides.length) % slides.length;
      const s = slides[i]; s.classList.add('on');
      t.innerHTML = s.dataset.title; m.innerHTML = s.dataset.meta; l.href = s.dataset.href; c.textContent = i + 1;
    };
    root.querySelector('[data-next]').addEventListener('click', () => go(i + 1));
    root.querySelector('[data-prev]').addEventListener('click', () => go(i - 1));
    document.addEventListener('keydown', e => {
      const r = root.getBoundingClientRect();
      if (r.top < innerHeight / 2 && r.bottom > innerHeight / 2) {
        if (e.key === 'ArrowRight') go(i + 1);
        if (e.key === 'ArrowLeft') go(i - 1);
      }
    });
  });

  // projects page: filter panel
  const pgrid = document.getElementById('pgrid');
  if (pgrid) {
    const toggle = document.querySelector('.pfilter__toggle'),
          panel = document.querySelector('.pfilter__panel'),
          clear = document.querySelector('.pfilter__clear'),
          empty = document.querySelector('.pgrid__empty'),
          boxes = [...document.querySelectorAll('.pfilter input')],
          cards = [...pgrid.querySelectorAll('.pcard')];
    const apply = () => {
      const sel = k => boxes.filter(b => b.dataset.filter === k && b.checked).map(b => b.value);
      const sec = sel('sector'), typ = sel('type'), on = sec.length || typ.length;
      let shown = 0;
      cards.forEach(c => {
        const ok = (!sec.length || sec.includes(c.dataset.sector)) && (!typ.length || typ.includes(c.dataset.type));
        c.hidden = !ok; if (ok) shown++;
      });
      pgrid.classList.toggle('is-filtered', !!on);
      clear.hidden = !on; empty.hidden = shown > 0;
    };
    toggle.addEventListener('click', () => {
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', open);
      toggle.querySelector('[data-label]').textContent = open ? 'Hide Filter' : 'Show Filter';
    });
    boxes.forEach(b => b.addEventListener('change', apply));
    clear.addEventListener('click', () => { boxes.forEach(b => b.checked = false); apply(); });
  }
})();
