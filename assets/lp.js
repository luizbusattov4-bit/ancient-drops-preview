/* Skaal Ancient Drops · página DTC 2.0 */
(function () {
  var VER = 'r4';
  var mq = window.matchMedia('(max-width: 760px)');
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (n) { return n < 0 ? 0 : n > 1 ? 1 : n; };

  /* ---------- vídeos: versão de celular, carrega perto da tela, pausa fora dela ---------- */
  var vids = $('video[data-src]');
  vids.forEach(function (v) {
    if (mq.matches && v.dataset.posterM) v.poster = v.dataset.posterM;
  });
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.src) v.src = (mq.matches && v.dataset.srcM) || v.dataset.src;
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (v.src) v.pause();
    });
  }, { rootMargin: '300px 0px' });
  vids.forEach(function (v) { vio.observe(v); });

  /* ---------- abertura: a janela começa logo abaixo do título ---------- */
  var hero = document.querySelector('.hero'), head = document.getElementById('heroHead');
  function medeHero() {
    if (!hero || !head) return;
    var r = head.getBoundingClientRect(), pin = hero.querySelector('.hero-pin').getBoundingClientRect();
    hero.style.setProperty('--wt', Math.round(r.bottom - pin.top + 24 + (parseFloat(hero.style.getPropertyValue('--p')) || 0) * 70) + 'px');
  }

  /* ---------- progresso por rolagem (só variáveis CSS; o CSS anima com transform) ---------- */
  var vis = new Set();
  var pio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); });
  }, { rootMargin: '120px 0px' });
  $('[data-v],[data-line]').forEach(function (el) { pio.observe(el); });

  var dock = document.getElementById('dock'), ofertas = $('#skn-oferta,#buynow2,.foot'), tick = false, lastP = -1;
  function frame() {
    tick = false;
    var vh = window.innerHeight, y = window.scrollY;
    if (hero) {
      var p = clamp((y - hero.offsetTop) / (hero.offsetHeight - vh));
      if (p !== lastP) { hero.style.setProperty('--p', p.toFixed(4)); hero.classList.toggle('open', p > .8); lastP = p; }
    }
    vis.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (el.hasAttribute('data-v')) el.style.setProperty('--v', clamp((vh - r.top) / (vh + r.height)).toFixed(4));
      else el.style.setProperty('--l', clamp((vh * .72 - r.top) / r.height).toFixed(4));
    });
    if (dock) {
      var show = hero ? y > hero.offsetTop + hero.offsetHeight - vh * .35 : y > vh;
      if (show) for (var i = 0; i < ofertas.length; i++) {
        var o = ofertas[i].getBoundingClientRect();
        if (o.top < vh * .7 && o.bottom > vh * .4) { show = false; break; }
      }
      dock.classList.toggle('show', show);
    }
  }
  function pede() { if (!tick) { tick = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', pede, { passive: true });
  window.addEventListener('resize', function () { medeHero(); pede(); });
  medeHero(); frame();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { medeHero(); pede(); });
  window.addEventListener('load', function () { medeHero(); pede(); });

  /* ---------- entrada dos blocos e contadores ---------- */
  function conta(el) {
    var alvo = +el.dataset.count, sep = el.dataset.sep || '', t0 = null, dur = 1500;
    function fmt(n) { return sep ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep) : String(n); }
    function passo(t) {
      if (!t0) t0 = t;
      var k = clamp((t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(alvo * e));
      if (k < 1) requestAnimationFrame(passo);
    }
    el.textContent = fmt(0); requestAnimationFrame(passo);
  }
  var rio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; rio.unobserve(el);
      var irmaos = $(':scope > [data-r]', el.parentNode), i = Math.min(irmaos.indexOf(el), 5);
      el.style.transitionDelay = (i > 0 ? i * 70 : 0) + 'ms';
      el.classList.add('in');
      $('[data-count]', el).forEach(conta);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $('[data-r]').forEach(function (el) { rio.observe(el); });

  /* ---------- pacotes: os dois blocos de oferta andam juntos ---------- */
  var PACK = [
    { price: '$29.00', link: 'https://tracking.jointtrick.com/click/1' },
    { price: '$69.99', link: 'https://tracking.jointtrick.com/click/2' },
    { price: '$99.99', link: 'https://tracking.jointtrick.com/click/3' }
  ];
  function escolhe(i) {
    $('[data-packs] [data-i]').forEach(function (b) { b.classList.toggle('on', +b.dataset.i === i); b.setAttribute('aria-pressed', +b.dataset.i === i); });
    $('.kit').forEach(function (k) { k.classList.toggle('on', +k.dataset.kit === i); });
    $('[data-cta]').forEach(function (a) { a.href = PACK[i].link; });
    $('[data-price]').forEach(function (s) { s.textContent = PACK[i].price; });
  }
  $('[data-packs] [data-i]').forEach(function (b) { b.addEventListener('click', function () { escolhe(+b.dataset.i); }); });

  /* ---------- galeria: rolagem nativa com encaixe, miniaturas e setas ---------- */
  var track = document.getElementById('galTrack'), thumbs = $('#galThumbs button'), gi = 0;
  function vaiPara(i, suave) {
    if (!track) return;
    var n = thumbs.length; i = (i + n) % n;
    track.scrollTo({ left: i * track.clientWidth, behavior: suave === false ? 'instant' : 'smooth' });
  }
  if (track) {
    track.addEventListener('scroll', function () {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      if (i === gi) return; gi = i;
      thumbs.forEach(function (t, k) { t.classList.toggle('on', k === i); });
    }, { passive: true });
    thumbs.forEach(function (t, k) { t.addEventListener('click', function () { vaiPara(k); }); });
    var pv = document.querySelector('.gal-nav.prev'), nx = document.querySelector('.gal-nav.next');
    if (pv) pv.addEventListener('click', function () { vaiPara(gi - 1); });
    if (nx) nx.addEventListener('click', function () { vaiPara(gi + 1); });
    $('[data-packs] [data-i]').forEach(function (b) {
      b.addEventListener('click', function () { if (!mq.matches && b.closest('.buy')) vaiPara(thumbs.length - 1); });
    });
  }

  /* ---------- perguntas: abre uma por vez ---------- */
  $('.acc').forEach(function (acc) {
    var ds = $('details', acc);
    ds.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) ds.forEach(function (o) { if (o !== d) o.open = false; }); }); });
  });

  /* ---------- ?debug mostra tela, versão e estado do vídeo ---------- */
  if (/[?&]debug/.test(location.search)) {
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;top:6px;left:6px;z-index:99;background:#000c;color:#0f0;font:11px/1.4 monospace;padding:6px 8px;border-radius:6px;white-space:pre';
    document.body.appendChild(box);
    setInterval(function () {
      var v = vids[0];
      box.textContent = VER + ' ' + innerWidth + 'x' + innerHeight + ' dpr' + devicePixelRatio + '\np=' + (hero ? hero.style.getPropertyValue('--p') : '-') + ' wt=' + (hero ? hero.style.getPropertyValue('--wt') : '-') + '\nvid ' + (v ? (v.currentSrc.split('/').pop() + ' rs' + v.readyState + (v.paused ? ' pausado' : ' tocando')) : '-');
    }, 400);
  }
})();
