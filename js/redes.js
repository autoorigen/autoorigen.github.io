/* =========================================================
   Redes sociales y WhatsApp de Autoorigen, desde data/redes.js.
   ========================================================= */
(function () {
  'use strict';
  var R = window.AO_REDES || {};
  var NOMBRES = { youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook', whatsapp: 'WhatsApp' };
  var ICONOS = {
    whatsapp: '<svg viewBox="0 0 24 24" class="social-card__icon"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 001.8-1.2 2.2 2.2 0 00.1-1.2c0-.1-.2-.2-.5-.3z"/></svg>'
  };
  function seguro(url) { return /^https:\/\//i.test(url || '') ? url : ''; }
  function wa(num) { var n = String(num || '').replace(/\D/g, ''); return n ? 'https://wa.me/' + n : ''; }
  function urlDe(red) { return red === 'whatsapp' ? wa(R.whatsapp) : seguro(R[red]); }
  function usuario(url) {
    var ruta = '';
    try { ruta = new URL(url).pathname; } catch (e) { return ''; }
    var m = ruta.match(/^\/(@?[A-Za-z0-9_.-]+)\/?$/);
    if (!m || /\.php$/i.test(m[1])) return '';
    return m[1].charAt(0) === '@' ? m[1] : '@' + m[1];
  }

  document.querySelectorAll('[data-red]').forEach(function (a) {
    var red = a.getAttribute('data-red');
    var svg = a.querySelector('svg');
    if (svg && !ICONOS[red]) ICONOS[red] = svg.outerHTML;
    var url = urlDe(red);
    if (!url) return;
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.removeAttribute('onclick');
    a.classList.remove('ph-box', 'is-pronto');
    var tag = a.querySelector('.ph-box__tag');
    if (tag) tag.remove();
    var t = a.querySelector('[data-red-texto]');
    if (t && red !== 'whatsapp') {
      t.textContent = a.classList.contains('social-card') ? (usuario(url) || 'Autoorigen') : NOMBRES[red] + ' ' + usuario(url);
    }
  });

  var numero = document.querySelector('[data-red-numero]');
  if (numero && R.whatsapp) {
    var n = String(R.whatsapp).replace(/\D/g, '');
    numero.textContent = n.length === 12 && n.indexOf('57') === 0
      ? '+57 ' + n.slice(2, 5) + ' ' + n.slice(5, 8) + ' ' + n.slice(8) : '+' + n;
  }

  // Íconos en el pie de página, solo de las redes que ya tienen enlace.
  var pie = document.getElementById('footerRedes');
  if (pie) {
    ['instagram', 'facebook', 'tiktok', 'youtube', 'whatsapp'].forEach(function (red) {
      var url = urlDe(red);
      if (!url) return;
      var a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
      a.setAttribute('aria-label', NOMBRES[red] + ' de Autoorigen');
      a.innerHTML = ICONOS[red] || NOMBRES[red];
      pie.appendChild(a);
    });
  }
})();
