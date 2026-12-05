/*!
 * Vértice · kit de movimiento
 * Inicializa Lenis (scroll suave) sincronizado con GSAP ScrollTrigger,
 * más tres ayudas por atributo: data-reveal, data-parallax y data-split.
 *
 * Requiere, antes de este archivo:
 *   vendor/gsap/gsap.min.js
 *   vendor/gsap/ScrollTrigger.min.js
 *   vendor/gsap/SplitText.min.js   (solo si usás data-split)
 *   vendor/lenis/lenis.min.js
 *   vendor/lenis/lenis.css         (en el <head>)
 *
 * Después queda disponible window.Vertice = { gsap, ScrollTrigger, lenis, reducedMotion }.
 * Opciones: definí window.VERTICE_MOTION = { lenis: {...}, reveal: false, ... } antes de cargar.
 */
(function () {
  'use strict';

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) {
    console.warn('[Vertice] Falta GSAP o ScrollTrigger: cargalos antes de kit/motion.js');
    return;
  }

  var opts = window.VERTICE_MOTION || {};
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var plugins = [ScrollTrigger];
  if (window.SplitText) plugins.push(window.SplitText);
  gsap.registerPlugin.apply(gsap, plugins);

  // Curvas de la casa (Emil Kowalski): nunca ease-in para entradas.
  gsap.defaults({ ease: 'power3.out', duration: 0.6 });

  // ---------- Lenis + ScrollTrigger ----------
  var lenis = null;
  if (window.Lenis && !reducedMotion && opts.lenis !== false) {
    lenis = new window.Lenis(Object.assign({
      lerp: 0.1,          // suavidad: más bajo = más lento
      wheelMultiplier: 1,
      anchors: true,      // los <a href="#id"> también se desplazan suave
      autoRaf: false      // el ritmo lo marca el ticker de GSAP
    }, opts.lenis || {}));

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  // ---------- data-reveal: aparece al entrar en pantalla ----------
  // <div data-reveal>  ·  data-reveal="left|right|scale"  ·  data-reveal-delay="0.2"
  function setupReveal() {
    var els = gsap.utils.toArray('[data-reveal]');
    if (!els.length) return;
    if (reducedMotion) { gsap.set(els, { autoAlpha: 1 }); return; }

    var from = {
      up: { y: 32 }, left: { x: -40 }, right: { x: 40 }, scale: { scale: 0.95 }
    };
    els.forEach(function (el) {
      var kind = el.getAttribute('data-reveal') || 'up';
      gsap.from(el, Object.assign({
        autoAlpha: 0,
        filter: 'blur(2px)',
        delay: parseFloat(el.getAttribute('data-reveal-delay')) || 0,
        clearProps: 'filter',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      }, from[kind] || from.up));
    });
  }

  // ---------- data-parallax: se mueve más lento/rápido que el scroll ----------
  // <img data-parallax="0.2">  (positivo = va más lento, negativo = más rápido)
  function setupParallax() {
    if (reducedMotion) return;
    gsap.utils.toArray('[data-parallax]').forEach(function (el) {
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0.2;
      gsap.fromTo(el, { yPercent: -speed * 50 }, {
        yPercent: speed * 50,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  // ---------- data-split: título que entra palabra por palabra ----------
  // <h2 data-split>  ·  data-split="chars" para letra por letra
  function setupSplit() {
    if (!window.SplitText) return;
    gsap.utils.toArray('[data-split]').forEach(function (el) {
      var type = el.getAttribute('data-split') === 'chars' ? 'chars' : 'words';
      if (reducedMotion) return;
      window.SplitText.create(el, {
        type: 'words,' + type,
        mask: type,
        autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self[type], {
            yPercent: 110,
            duration: 0.7,
            stagger: type === 'chars' ? 0.02 : 0.06,
            scrollTrigger: { trigger: el, start: 'top 85%', once: true }
          });
        }
      });
    });
  }

  function init() {
    if (opts.split !== false) setupSplit();
    if (opts.reveal !== false) setupReveal();
    if (opts.parallax !== false) setupParallax();
    // Recalcular cuando cargan imágenes/fuentes y cambia la altura
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }

  window.Vertice = { gsap: gsap, ScrollTrigger: ScrollTrigger, lenis: lenis, reducedMotion: reducedMotion };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
