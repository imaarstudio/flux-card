/* Flux — interactions. No dependencies. */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Nav: condense on scroll ─────────────────────────── */
  var nav = document.getElementById('nav');
  var onScroll = function () {
    nav.classList.toggle('is-stuck', window.scrollY > 24);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── Mobile menu ─────────────────────────────────────── */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');

  var setMenu = function (open) {
    menu.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  };

  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ── Scroll reveal ───────────────────────────────────── */
  var reveals = document.querySelectorAll('.reveal');

  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });

    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ── Stats count-up ──────────────────────────────────── */
  var nums = document.querySelectorAll('[data-count]');

  var run = function (el) {
    var target = parseFloat(el.dataset.count);
    var prefix = el.dataset.prefix || '';
    var suffix = el.dataset.suffix || '';
    var dur = 1400;
    var t0 = null;

    var frame = function (t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  if (reduced || !('IntersectionObserver' in window)) {
    nums.forEach(function (el) {
      el.textContent = (el.dataset.prefix || '') + el.dataset.count + (el.dataset.suffix || '');
    });
  } else {
    var numObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        numObs.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    nums.forEach(function (el) { numObs.observe(el); });
  }

  /* ── Feature cards: cursor-tracked glow ──────────────── */
  document.querySelectorAll('.card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 100 + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 100 + '%');
    });
  });

  /* ── Card shot: tilt toward the pointer ──────────────── */
  var shot = document.getElementById('cardshot');
  if (shot && !reduced && window.matchMedia('(pointer: fine)').matches) {
    var wrapEl = shot.parentElement;

    wrapEl.addEventListener('pointermove', function (e) {
      var r = wrapEl.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      shot.style.setProperty('--ry', (-7 + x * 16).toFixed(2) + 'deg');
      shot.style.setProperty('--rx', (4 - y * 12).toFixed(2) + 'deg');
    });

    wrapEl.addEventListener('pointerleave', function () {
      shot.style.setProperty('--ry', '-7deg');
      shot.style.setProperty('--rx', '4deg');
    });
  }

  /* ── FAQ: one open at a time ─────────────────────────── */
  var faqs = document.querySelectorAll('.faq details');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      faqs.forEach(function (other) { if (other !== d) other.open = false; });
    });
  });

  /* ── Apply form ──────────────────────────────────────── */
  var form = document.getElementById('applyForm');
  if (form) {
    var input = document.getElementById('email');
    var msg = document.getElementById('formMsg');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = input.value.trim();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

      msg.classList.toggle('is-err', !ok);
      input.setAttribute('aria-invalid', String(!ok));

      if (!ok) {
        msg.textContent = 'Enter an email address we can reach you at.';
        input.focus();
        return;
      }

      msg.textContent = 'Thank you — your application link is on its way to ' + value + '.';
      form.reset();
      input.removeAttribute('aria-invalid');
    });

    input.addEventListener('input', function () {
      msg.textContent = '';
      input.removeAttribute('aria-invalid');
    });
  }
})();
