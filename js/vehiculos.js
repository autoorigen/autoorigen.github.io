/* =========================================================
   Vehículos en venta, desde data/vehiculos.js
   (lo genera Compraventa/herramientas/publicar_vehiculo.py).

   - Cada tarjeta tiene su galería (flechas, deslizar con el dedo).
   - Al tocar la foto o "Ver ficha completa" se abre la ficha del
     vehículo con todas sus fotos, miniaturas y datos.
   - Dirección directa a una ficha: index.html#vehiculo/<slug>
   Si no hay vehículos publicados, quedan las tarjetas de ejemplo.
   ========================================================= */
(function () {
  'use strict';
  var lista = window.AO_VEHICULOS || [];
  var grid = document.getElementById('vehiculosGrid');
  if (!grid || !lista.length) return;

  // Tarjeta del vehículo destacado en el inicio (el del video).
  var dest = document.getElementById('heroDestacado');
  var vd = lista.filter(function (x) { return /burbuja/.test(x.slug); })[0];
  if (dest && vd) {
    dest.querySelector('.hero__destacado-nombre').textContent = vd.nombre;
    dest.querySelector('.hero__destacado-datos').textContent =
      [vd.transmision, vd.combustible, vd.ciudad].filter(Boolean).join(' · ');
    dest.querySelector('.hero__destacado-precio').textContent = vd.precio ? '$' + Number(vd.precio).toLocaleString('es-CO') : '';
    dest.href = '#vehiculo/' + vd.slug;
    dest.hidden = false;
  }
  var REDES = window.AO_REDES || {};

  // ---------- utilidades ----------
  function el(tag, clase, texto) {
    var n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto != null) n.textContent = texto;
    return n;
  }
  function pesos(v) { return v ? '$' + Number(v).toLocaleString('es-CO') : 'Precio a convenir'; }
  function km(v) { return v ? Number(v).toLocaleString('es-CO') + ' km' : null; }
  function numeroWa(v) { return String(v.whatsapp || REDES.whatsapp || '').replace(/\D/g, ''); }
  function linkWa(v) {
    var n = numeroWa(v);
    return n ? 'https://wa.me/' + n + '?text=' +
      encodeURIComponent('Hola Autoorigen, me interesa el ' + v.nombre + '.') : '';
  }
  function precioTexto(v) { return pesos(v.precio) + (v.precio && v.negociable ? ' · negociable' : ''); }
  function specs(v) {
    return [v.anio, km(v.kilometraje), v.transmision, v.combustible, v.ciudad]
      .filter(Boolean).map(String);
  }

  // Precarga: cada foto se descarga una sola vez. Si tarda más de 12 s se
  // muestra igual (el navegador la sigue cargando), para no quedar trabado.
  var cache = {};
  function precargar(src) {
    if (!cache[src]) {
      cache[src] = new Promise(function (ok) {
        var i = new Image(), listo = false;
        function fin() { if (!listo) { listo = true; ok(src); } }
        i.onload = i.onerror = fin;
        setTimeout(fin, 12000);
        i.src = src;
      });
    }
    return cache[src];
  }
  // Descarga en fila (de a una) para no saturar la conexión del celular.
  function precargarTodas(lista) {
    lista.reduce(function (p, src) { return p.then(function () { return precargar(src); }); }, Promise.resolve());
  }

  /* Visor reutilizable: una <img> que cambia de foto con fundido,
     sin mostrar nunca el texto alternativo ni una imagen rota. */
  function crearVisor(v, contenedor, alCambiar, fuentes) {
    fuentes = fuentes || v.fotos;
    var img = el('img', 'ao-visor__img');
    var cargando = el('span', 'ao-visor__cargando');
    cargando.setAttribute('aria-hidden', 'true');
    contenedor.appendChild(cargando);
    img.alt = v.nombre;
    img.decoding = 'async';
    img.draggable = false;
    contenedor.appendChild(img);
    var actual = -1, pedido = 0, espera = null;

    function ir(k) {
      var n = fuentes.length;
      k = ((k % n) + n) % n;
      if (k === actual) return;
      var turno = ++pedido;
      actual = k;
      if (alCambiar) alCambiar(k);
      clearTimeout(espera);
      espera = setTimeout(function () { if (turno === pedido) contenedor.classList.add('is-cargando'); }, 150);
      precargar(fuentes[k]).then(function (src) {
        if (turno !== pedido) return;          // ya se pidió otra foto
        clearTimeout(espera);
        contenedor.classList.remove('is-cargando');
        img.classList.add('is-cambiando');
        requestAnimationFrame(function () {
          img.src = src;
          img.alt = v.nombre + ' — foto ' + (k + 1) + ' de ' + n;
          img.classList.remove('is-cambiando');
        });
      });
      // adelantar la siguiente y la anterior
      precargar(fuentes[(k + 1) % n]);
      precargar(fuentes[(k - 1 + n) % n]);
    }

    // Deslizar con el dedo
    var x0 = null;
    contenedor.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    contenedor.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) ir(actual + (dx < 0 ? 1 : -1));
    });

    return { ir: ir, actual: function () { return actual; } };
  }

  function flechas(contenedor, visor, n) {
    if (n < 2) return;
    [['prev', '‹', 'Foto anterior', -1], ['next', '›', 'Foto siguiente', 1]].forEach(function (f) {
      var b = el('button', 'vehicle-card__nav vehicle-card__nav--' + f[0], f[1]);
      b.type = 'button';
      b.setAttribute('aria-label', f[2]);
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        visor.ir(visor.actual() + f[3]);
      });
      contenedor.appendChild(b);
    });
  }

  // ---------- tarjetas ----------
  grid.innerHTML = '';
  lista.forEach(function (v) {
    var card = el('article', 'vehicle-card vehicle-card--real');
    card.setAttribute('data-reveal', '');

    var media = el('div', 'vehicle-card__media');
    media.setAttribute('role', 'button');
    media.tabIndex = 0;
    media.setAttribute('aria-label', 'Ver todas las fotos del ' + v.nombre);
    var cont = el('span', 'vehicle-card__count');
    var medianas = v.medianas || v.fotos;
    var visor = crearVisor(v, media, function (k) {
      cont.textContent = (k + 1) + ' / ' + v.fotos.length;
    }, medianas);
    // Cuando la tarjeta aparece en pantalla, se bajan sus fotos livianas.
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { obs.disconnect(); precargarTodas(medianas); }
      }, { rootMargin: '300px' });
      obs.observe(card);
    }
    flechas(media, visor, v.fotos.length);
    media.appendChild(cont);
    visor.ir(0);
    media.addEventListener('click', function () { abrirFicha(v, visor.actual()); });
    media.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirFicha(v, visor.actual()); }
    });
    card.appendChild(media);

    var body = el('div', 'vehicle-card__body');
    body.appendChild(el('h3', null, v.nombre));
    var ul = el('ul', 'vehicle-card__specs');
    specs(v).forEach(function (t) { ul.appendChild(el('li', null, t)); });
    body.appendChild(ul);
    if (v.estado) body.appendChild(el('p', 'vehicle-card__estado', v.estado));
    if (v.pendientes && v.pendientes.length) {
      body.appendChild(el('p', 'vehicle-card__pendientes',
        'Pendiente: ' + v.pendientes.map(function (p) { return p.nombre; }).join(' · ')));
    }
    body.appendChild(el('p', 'vehicle-card__price', precioTexto(v)));
    var ver = el('button', 'btn btn--ghost vehicle-card__ver', 'Ver ficha completa · ' + v.fotos.length + ' fotos');
    ver.type = 'button';
    ver.addEventListener('click', function () { abrirFicha(v, 0); });
    body.appendChild(ver);
    var wa = linkWa(v);
    if (wa) {
      var a = el('a', 'btn btn--cta', 'Preguntar por WhatsApp');
      a.href = wa; a.target = '_blank'; a.rel = 'noopener';
      body.appendChild(a);
    }
    card.appendChild(body);
    grid.appendChild(card);
  });

  // Historia (lo que le hemos hecho) y pendientes con costo aproximado.
  function fecha(f) {
    if (!f) return '';
    var d = new Date(f + 'T12:00:00');
    return isNaN(d) ? '' : d.toLocaleDateString('es-CO', { month: 'short', year: 'numeric' });
  }
  function seccionArreglos(info, v) {
    var hist = v.historia || [], pend = v.pendientes || [];
    if (hist.length) {
      var h = el('section', 'ao-ficha__bloque');
      h.appendChild(el('h4', null, 'Lo que le hemos hecho'));
      var ol = el('ol', 'ao-ficha__historia');
      hist.forEach(function (x) {
        var li = el('li');
        if (x.fecha) li.appendChild(el('span', 'ao-ficha__fecha', fecha(x.fecha)));
        li.appendChild(el('span', null, x.texto));
        ol.appendChild(li);
      });
      h.appendChild(ol);
      info.appendChild(h);
    }
    if (pend.length) {
      var p = el('section', 'ao-ficha__bloque');
      p.appendChild(el('h4', null, 'Pendiente por arreglar'));
      p.appendChild(el('p', 'ao-ficha__nota', 'Se vende en el estado actual, o te lo entregamos arreglado sumando estos costos.'));
      var ul = el('ul', 'ao-ficha__pendientes');
      var total = 0, sinCosto = 0;
      pend.forEach(function (x) {
        var li = el('li');
        li.appendChild(el('span', null, x.nombre));
        li.appendChild(el('span', 'ao-ficha__monto', x.monto ? pesos(x.monto) : 'Por cotizar'));
        if (x.monto) total += x.monto; else sinCosto++;
        ul.appendChild(li);
      });
      p.appendChild(ul);
      if (total && v.precio) {
        p.appendChild(el('p', 'ao-ficha__total', 'Arreglado: desde ' + pesos(v.precio + total) +
          (sinCosto ? ' + lo que esté por cotizar' : '')));
      }
      info.appendChild(p);
    }
  }

  // ---------- ficha completa (ventana) ----------
  var dlg = el('dialog', 'ao-ficha');
  dlg.setAttribute('aria-label', 'Ficha del vehículo');
  document.body.appendChild(dlg);
  var visorFicha = null, vehiculoAbierto = null;

  function abrirFicha(v, desde) {
    vehiculoAbierto = v;
    dlg.innerHTML = '';
    var cerrar = el('button', 'ao-ficha__cerrar', '×');
    cerrar.type = 'button';
    cerrar.setAttribute('aria-label', 'Cerrar');
    cerrar.addEventListener('click', function () { dlg.close(); });
    dlg.appendChild(cerrar);

    var cuerpo = el('div', 'ao-ficha__cuerpo');
    var galeria = el('div', 'ao-ficha__galeria');
    var escena = el('div', 'ao-ficha__escena');
    var contador = el('span', 'vehicle-card__count');
    var miniaturas = el('div', 'ao-ficha__miniaturas');
    var botones = [];
    visorFicha = crearVisor(v, escena, function (k) {
      contador.textContent = (k + 1) + ' / ' + v.fotos.length;
      botones.forEach(function (b, i) {
        b.classList.toggle('is-activa', i === k);
        if (i === k) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      });
    });
    flechas(escena, visorFicha, v.fotos.length);
    escena.appendChild(contador);
    v.fotos.forEach(function (src, i) {
      var b = el('button', 'ao-ficha__mini');
      b.type = 'button';
      b.setAttribute('aria-label', 'Foto ' + (i + 1));
      var m = el('img');
      m.src = (v.medianas || v.fotos)[i]; m.alt = ''; m.loading = 'lazy';
      b.appendChild(m);
      b.addEventListener('click', function () { visorFicha.ir(i); });
      botones.push(b);
      miniaturas.appendChild(b);
    });
    galeria.appendChild(escena);
    galeria.appendChild(miniaturas);
    cuerpo.appendChild(galeria);

    var info = el('div', 'ao-ficha__info');
    info.appendChild(el('p', 'eyebrow', 'VEHÍCULO EN VENTA'));
    info.appendChild(el('h3', 'ao-ficha__titulo', v.nombre));
    info.appendChild(el('p', 'ao-ficha__precio', precioTexto(v)));
    var dl = el('dl', 'ao-ficha__datos');
    [['Año', v.anio], ['Kilometraje', km(v.kilometraje)], ['Transmisión', v.transmision],
     ['Combustible', v.combustible], ['Color', v.color], ['Ciudad', v.ciudad]
    ].forEach(function (d) {
      if (!d[1]) return;
      var fila = el('div');
      fila.appendChild(el('dt', null, d[0]));
      fila.appendChild(el('dd', null, String(d[1])));
      dl.appendChild(fila);
    });
    info.appendChild(dl);
    if (v.estado) info.appendChild(el('p', 'ao-ficha__estado', v.estado));
    if (v.descripcion) info.appendChild(el('p', 'ao-ficha__desc', v.descripcion));
    seccionArreglos(info, v);
    if (v.destacados && v.destacados.length) {
      var ul = el('ul', 'ao-ficha__destacados');
      v.destacados.forEach(function (t) { ul.appendChild(el('li', null, t)); });
      info.appendChild(ul);
    }
    var wa = linkWa(v);
    if (wa) {
      var a = el('a', 'btn btn--cta', 'Preguntar por WhatsApp');
      a.href = wa; a.target = '_blank'; a.rel = 'noopener';
      info.appendChild(a);
    } else {
      var c = el('a', 'btn btn--cta', 'Preguntar por este vehículo');
      c.href = '#contacto';
      c.addEventListener('click', function () { dlg.close(); });
      info.appendChild(c);
    }
    cuerpo.appendChild(info);
    dlg.appendChild(cuerpo);

    visorFicha.ir(desde || 0);
    if (!dlg.open) dlg.showModal();
    document.documentElement.classList.add('ao-sin-scroll');
    if (location.hash !== '#vehiculo/' + v.slug) history.replaceState(null, '', '#vehiculo/' + v.slug);
  }

  dlg.addEventListener('close', function () {
    vehiculoAbierto = null;
    document.documentElement.classList.remove('ao-sin-scroll');
    if (location.hash.indexOf('#vehiculo/') === 0) history.replaceState(null, '', '#vehiculos');
  });
  // Clic fuera del contenido = cerrar
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  document.addEventListener('keydown', function (e) {
    if (!vehiculoAbierto || !visorFicha) return;
    if (e.key === 'ArrowRight') visorFicha.ir(visorFicha.actual() + 1);
    if (e.key === 'ArrowLeft') visorFicha.ir(visorFicha.actual() - 1);
  });

  function desdeDireccion() {
    var m = location.hash.match(/^#vehiculo\/([a-z0-9-]+)$/);
    if (!m) return;
    var v = lista.filter(function (x) { return x.slug === m[1]; })[0];
    if (v) abrirFicha(v, 0);
  }
  window.addEventListener('hashchange', desdeDireccion);
  desdeDireccion();
})();
