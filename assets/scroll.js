/* ===========================================================
   בר-אל — GSAP ScrollTrigger foundation
   Loaded AFTER assets/vendor/gsap.min.js + ScrollTrigger.min.js.

   Graceful degradation: if GSAP is missing OR the user prefers
   reduced motion, we do NOTHING and the CSS static fallbacks show
   (all content visible, no scroll-controlled animation).
   =========================================================== */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  initScrollMedia();
  initScrollStory();
  initScrollGallery();
  initRoomsGallery();

  // Recompute after fonts/images settle — prevents drift & layout shift.
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });

  /* ---- Scroll-synced media section ("scrub") ---- */
  function initScrollMedia() {
    var track = document.querySelector('[data-media-track]');
    if (!track) return;

    var section = track.closest('.media-scroll');
    var frame   = track.querySelector('[data-media-frame]');
    var bar     = track.querySelector('[data-media-bar]');
    section.classList.add('media-ready');

    gsap.from(frame, {
      autoAlpha: 0, y: 28, scale: 0.985, duration: 0.9, ease: 'power2.out',
      scrollTrigger: { trigger: section, start: 'top 72%', once: true }
    });

    ScrollTrigger.create({
      trigger: track, start: 'top top', end: 'bottom bottom', scrub: 0.6,
      onUpdate: function (self) {
        var p = self.progress;
        if (bar) gsap.set(bar, { scaleX: p });

        /* ▸▸▸ FUTURE VIDEO — uncomment once <video data-media-video> is inside .media-frame:
        var video = track.querySelector('[data-media-video]');
        if (video && video.duration) {
          video.currentTime = p * video.duration;   // scroll position === playback position
        }
        ◂◂◂ */
      }
    });
  }

  /* ---- About: staged scroll storytelling ----
     Sticky visual card + text "steps" that fade/slide in on scroll.
     scrub makes it reversible: scroll down reveals the next step,
     scroll up returns to the previous one. Calm, no pin, no layout shift. */
  function initScrollStory() {
    var section = document.querySelector('.story');
    if (!section) return;

    var card  = section.querySelector('[data-story-card]');
    var steps = section.querySelectorAll('[data-story-step]');

    // Visual card: one soft entrance, then it stays (sticky on desktop).
    if (card) {
      gsap.fromTo(card,
        { autoAlpha: 0, y: 24, scale: 0.985 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 1, ease: 'power2.out',
          scrollTrigger: { trigger: section, start: 'top 78%', once: true } });
    }

    // Text steps: gentle, reversible staged reveal.
    Array.prototype.forEach.call(steps, function (step) {
      gsap.fromTo(step,
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, ease: 'none',
          scrollTrigger: { trigger: step, start: 'top 88%', end: 'top 60%', scrub: 0.6 } });
    });
  }

  /* ---- Team "faces" section (directly below the image story): a calm staggered reveal ----
     NOT pinned. The old pinned assembly created a blank lead-in and grabbed the scroll right
     after the image story (abrupt jump). A plain reveal-on-enter flows in naturally with no
     dead space. GSAP's from() owns the hidden state, so if GSAP fails the cards stay visible. */
  function initScrollGallery() {
    var section = document.querySelector('[data-gallery]');
    if (!section) return;
    var head  = section.querySelector('.section-head');
    var items = section.querySelectorAll('[data-gallery-item]');
    if (!items.length) return;

    section.classList.add('gallery-ready');

    gsap.fromTo(head, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out',
      scrollTrigger: { trigger: head, start: 'top 84%' } });
    gsap.fromTo(items, { autoAlpha: 0, y: 40, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: 'power2.out', stagger: 0.14,
      scrollTrigger: { trigger: section, start: 'top 74%' } });
  }

  /* ---- Rooms storytelling gallery: the section PINS on desktop and the active image +
     text change with scroll progress (reversible). Data-driven — reads every
     [data-rgal-item]. A GSAP pin (not CSS sticky) is used so it is immune to the site's
     ancestor overflow/clip context, which is what broke the old sticky version. A grouped
     progress rail (first 4, then the rest) paces the story into two visible groups.
     Mobile keeps a calm stacked reveal; reduced motion falls back to the static stack. */
  function initRoomsGallery() {
    var section = document.querySelector('[data-rgal]');
    if (!section) return;
    var copy  = section.querySelector('.rgal-copy');
    var items = section.querySelectorAll('[data-rgal-item]');
    var elLabel = section.querySelector('[data-rgal-label]');
    var elTitle = section.querySelector('[data-rgal-title]');
    var elDesc  = section.querySelector('[data-rgal-desc]');
    if (!items.length) return;
    var n = items.length, cur = -1, crossfade = false;

    function applyText(i) {
      var it = items[i]; if (!it) return;
      elLabel.textContent = it.getAttribute('data-label') || '';
      elTitle.textContent = it.getAttribute('data-title') || '';
      elDesc.textContent  = it.getAttribute('data-desc') || '';
    }
    // SINGLE SOURCE OF TRUTH: index `i` drives image + number + title + description + dot,
    // all changed together in this one function so they can never drift apart.
    function setActive(i) {
      if (i === cur) return;
      var prev = cur; cur = i;
      var dir = (prev === -1 || i >= prev) ? 1 : -1;   // forward (down) vs back (up)
      applyText(i);
      gsap.fromTo([elLabel, elTitle, elDesc], { autoAlpha: 0.2, y: 10 * dir }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.04, overwrite: true });
      if (crossfade) {   // desktop: images overlap in one frame → soft fade + gentle directional slide
        if (items[prev]) gsap.to(items[prev], { autoAlpha: 0, duration: 0.45, ease: 'power2.out', overwrite: true });
        gsap.fromTo(items[i], { autoAlpha: 0, yPercent: 4 * dir, scale: 1.02 }, { autoAlpha: 1, yPercent: 0, scale: 1, duration: 0.65, ease: 'power3.out', overwrite: true });
      }
    }
    applyText(0); cur = 0;

    // Single image → elegant reveal (no pin/scrub, no dead-scroll).
    if (n < 2) {
      gsap.fromTo(copy, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out',
        scrollTrigger: { trigger: section, start: 'top 74%', once: true } });
      gsap.fromTo(items[0], { autoAlpha: 0, y: 34, scale: 0.985 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1, ease: 'power2.out',
        scrollTrigger: { trigger: section, start: 'top 74%', once: true } });
      return;
    }

    var mm = gsap.matchMedia();

    // Desktop: real GSAP PIN. ONE ScrollTrigger + ONE source of truth (activeIndex): scroll
    // progress → floor(progress*n) → setActive(), which moves image + number + title + desc +
    // dot together (no separate scrubbed image track that could lag the text). A generous
    // distance (≈0.64 screen per image) keeps it from feeling rushed, and the pin holds until
    // the LAST image is shown before releasing — so the user is never pushed to the next
    // section before the sequence finishes.
    mm.add('(min-width: 821px)', function () {
      section.classList.add('is-scrolly');
      crossfade = true;
      var viewport = section.querySelector('.rgal-viewport');
      gsap.set(items, { autoAlpha: 0 }); gsap.set(items[0], { autoAlpha: 1 });
      cur = 0;
      var st = ScrollTrigger.create({
        trigger: viewport, start: 'top top', end: '+=' + Math.round((n - 1) * 45) + '%',
        pin: true, pinSpacing: true, anticipatePin: 1, invalidateOnRefresh: true,
        // snap makes ONE scroll gesture settle on ONE image (directional: any nudge advances a step)
        snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.5 }, delay: 0.04, ease: 'power2.inOut', directional: true },
        onUpdate: function (self) { setActive(Math.max(0, Math.min(n - 1, Math.round(self.progress * (n - 1))))); }
      });
      // Clean up manual state if the viewport crosses to the mobile breakpoint.
      return function () { crossfade = false; section.classList.remove('is-scrolly'); gsap.set(items, { clearProps: 'all' }); cur = -1; setActive(0); };
    });

    // Mobile: no pin — a calm stacked reveal; the sticky text panel updates as each enters.
    mm.add('(max-width: 820px)', function () {
      for (var i = 0; i < n; i++) {
        (function (idx) {
          gsap.fromTo(items[idx], { autoAlpha: idx === 0 ? 1 : 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out',
            scrollTrigger: { trigger: items[idx], start: 'top 80%',
              onEnter: function () { setActive(idx); }, onEnterBack: function () { setActive(idx); } } });
        })(i);
      }
    });
  }
})();
