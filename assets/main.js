// בר-אל — header + drawer interactions
(function () {
  var header   = document.getElementById('siteHeader');
  var toggle   = document.getElementById('navToggle');
  var drawer   = document.getElementById('mobileNav');
  var backdrop = document.getElementById('navBackdrop');
  var hero     = document.querySelector('.hero');

  // Header: transparent over hero, glass once scrolled past it.
  function updateHeader() {
    var threshold = hero ? hero.offsetHeight - header.offsetHeight - 40 : 80;
    if (window.scrollY > Math.max(threshold, 40)) header.removeAttribute('data-over-hero');
    else header.setAttribute('data-over-hero', 'true');
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  window.addEventListener('resize', updateHeader);
  updateHeader();

  // Mobile drawer
  function setMenu(open) {
    toggle.classList.toggle('open', open);
    drawer.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  toggle.addEventListener('click', function () { setMenu(!drawer.classList.contains('open')); });
  backdrop.addEventListener('click', function () { setMenu(false); });
  drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Single-open FAQ accordion
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (item.open) faqItems.forEach(function (o) { if (o !== item) o.open = false; });
    });
  });
})();

// Subtle scroll-reveal (fade + small slide-up + gentle stagger)
(function () {
  // html.js is set in <head> only when motion is allowed; otherwise do nothing.
  if (!document.documentElement.classList.contains('js')) return;

  var SEL = '.section-head,.about-copy,.about-media,.assurance-line,.assurance-chips,' +
            '.pillar,.area-card,.article-card,.quote,.step,' +
            '.contact-form,.contact-panel,.faq,.footer-inner';
  var els = Array.prototype.slice.call(document.querySelectorAll(SEL));
  function revealAll() { els.forEach(function (e) { e.classList.add('is-visible'); }); }

  try {
    // Gentle stagger within grid groups.
    ['.pillars', '.areas-grid', '.articles-grid', '.quotes', '.steps'].forEach(function (g) {
      Array.prototype.slice.call(document.querySelectorAll(g)).forEach(function (group) {
        var i = 0;
        Array.prototype.slice.call(group.children).forEach(function (child) {
          if (child.matches && child.matches(SEL)) {
            child.style.setProperty('--reveal-delay', Math.min(i * 70, 350) + 'ms');
            i++;
          }
        });
      });
    });

    if (!('IntersectionObserver' in window)) { revealAll(); return; }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    els.forEach(function (e) { io.observe(e); });
  } catch (err) {
    revealAll();
  }
})();

// Hero background video: resilient muted autoplay; fully stopped under reduced motion.
(function () {
  var v = document.querySelector('.hero-video');
  if (!v) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    // CSS hides it; here we make sure it never buffers or plays (performance + a11y).
    v.removeAttribute('autoplay');
    try { v.pause(); } catch (e) {}
    v.preload = 'none';
    var src = v.querySelector('source');
    if (src) src.removeAttribute('src');
    try { v.removeAttribute('src'); v.load(); } catch (e) {}
    return;
  }

  // Some browsers need an explicit play() for muted autoplay (e.g. bfcache/tab return).
  function tryPlay() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if (v.readyState >= 2) tryPlay(); else v.addEventListener('canplay', tryPlay, { once: true });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tryPlay(); });
  window.addEventListener('pageshow', tryPlay);
})();
