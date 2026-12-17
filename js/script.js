/* =========================================================
   AUTOORIGEN — V1 PROTOTYPE SCRIPT
   Preloader · header state · mobile nav · scroll reveal · form demo
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Preloader ---------- */
  var preloader = document.getElementById('preloader');
  function hidePreloader() {
    if (!preloader) return;
    preloader.classList.add('is-hidden');
    setTimeout(function () { preloader.remove(); }, 700);
  }
  if (reduceMotion) {
    hidePreloader();
  } else {
    window.addEventListener('load', function () {
      setTimeout(hidePreloader, 500);
    });
    // Safety net in case 'load' takes too long (e.g. slow fonts)
    setTimeout(hidePreloader, 2500);
  }

  /* ---------- Header scroll state ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (window.scrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');

  function closeNav() {
    mainNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Abrir menú');
  }
  function openNav() {
    mainNav.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Cerrar menú');
  }

  navToggle.addEventListener('click', function () {
    var isOpen = mainNav.classList.contains('is-open');
    if (isOpen) { closeNav(); } else { openNav(); }
  });

  mainNav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeNav);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    // Hero elements reveal immediately on load (not on scroll)
    var heroEls = document.querySelectorAll('.hero [data-reveal]');
    heroEls.forEach(function (el) { el.classList.add('is-visible'); });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(function (el) {
      if (!el.classList.contains('is-visible')) observer.observe(el);
    });
  }

  /* ---------- Contact form (prototype demo — no backend) ---------- */
  var form = document.getElementById('contactForm');
  var formNote = document.getElementById('formNote');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        formNote.textContent = 'Revisa los campos obligatorios antes de enviar.';
        return;
      }
      formNote.textContent = 'Prototipo de demostración: este formulario aún no está conectado a un envío real. En V2 se integrará con WhatsApp / correo / backend.';
      form.reset();
    });
  }
})();

/* Video del inicio: versión vertical en celular, horizontal en computador. */
(function () {
  var v = document.getElementById('heroVideo');
  if (!v || !v.dataset.escritorio) return;
  var q = ((document.currentScript && document.currentScript.src) || '').split('?v=')[1] || '1';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ver = (v.querySelector('source') || {}).src || '';
  function elegir() {
    var movil = window.matchMedia('(max-width: 860px), (orientation: portrait)').matches;
    var base = movil ? v.dataset.movil : v.dataset.escritorio;
    if (ver === base) return;
    ver = base;
    v.poster = base + '.jpg?v=' + q;
    v.innerHTML = '<source src="' + base + '.webm?v=' + q + '" type="video/webm">' +
                  '<source src="' + base + '.mp4?v=' + q + '" type="video/mp4">';
    v.load();
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  elegir();
  window.addEventListener('resize', function () { clearTimeout(elegir.t); elegir.t = setTimeout(elegir, 300); });
})();
