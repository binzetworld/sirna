/* =========================================================
   SIRNA. — Motion & Effects Controller
   - Lenis Smooth Scroll
   - GPU-Composited Custom Cursor Follower (hides system cursor cleanly)
   - Reliable Fade-in-up on scroll & Masked Text Reveal (observes parents!)
   ========================================================= */

window.SIRNA_EFFECTS = (() => {
  let lenis = null;
  let revealObserver = null;

  /* ---------- 1. Lenis Smooth Scroll ---------- */
  function initSmoothScroll() {
    if (document.getElementById('landingPage')) return;
    if (typeof window.Lenis === 'undefined') return;

    lenis = new window.Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (target && lenis) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -95 });
      }
    });
  }

  function stopScroll() {
    if (lenis) lenis.stop();
  }

  function startScroll() {
    if (lenis) lenis.start();
  }

  function scrollToElement(el) {
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: -95 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  /* ---------- 2. Fade-in-up on Scroll, Staggered Load & Text Reveal ---------- */
  function revealElement(el) {
    el.classList.add('is-revealed');
  }

  function observeReveals() {
    // Observe [data-reveal] AND parent .text-reveal containers (never hidden child lines!)
    const targets = document.querySelectorAll('[data-reveal]:not(.is-revealed), .text-reveal:not(.is-revealed)');
    if (targets.length === 0) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach(revealElement);
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              revealElement(entry.target);
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05, rootMargin: '0px 0px -24px 0px' }
      );
    }

    const vh = window.innerHeight || 900;
    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      // Immediately trigger smooth reveal on next frame for above-the-fold elements
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => revealElement(el));
        });
      } else {
        revealObserver.observe(el);
      }
    });
  }

  /* ---------- 3. GPU-Composited Custom Cursor Follower (Persists Across Page Clicks) ---------- */
  function initCursorFollower() {
    const finePointer =
      window.matchMedia &&
      (window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
        window.matchMedia('(any-pointer: fine)').matches);
    if (!finePointer) return;

    document.documentElement.classList.add('has-custom-cursor');
    const blankCursor =
      'url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=") 0 0, none';
    document.documentElement.style.setProperty('cursor', blankCursor, 'important');
    document.body.style.setProperty('cursor', blankCursor, 'important');

    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.innerHTML = '<div class="cursor-ring-inner"></div>';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let isHoveringInteractive = false;

    const CURSOR_STORAGE_KEY = 'sirna_cursor_pos';
    const interactiveSelector =
      'a, button, input, select, textarea, label, .catalog-card, .search-card, .landing-logo-trigger, .search-tag';

    // Restore last cursor position immediately after navigating between pages
    try {
      const saved = sessionStorage.getItem(CURSOR_STORAGE_KEY);
      if (saved) {
        const pos = JSON.parse(saved);
        if (typeof pos.x === 'number' && typeof pos.y === 'number') {
          mouseX = pos.x;
          mouseY = pos.y;
          ringX = pos.x;
          ringY = pos.y;
          visible = true;
          dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
          ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
          dot.classList.add('is-visible');
          ring.classList.add('is-visible');
        }
      }
    } catch (e) {
      // Ignore storage errors
    }

    function saveCursorPos() {
      if (!visible) return;
      try {
        sessionStorage.setItem(CURSOR_STORAGE_KEY, JSON.stringify({ x: mouseX, y: mouseY }));
      } catch (e) {
        // Ignore storage errors
      }
    }

    function updatePosition(e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        dot.classList.add('is-visible');
        ring.classList.add('is-visible');
      }

      const nextHover = Boolean(e.target && e.target.closest && e.target.closest(interactiveSelector));
      if (nextHover !== isHoveringInteractive) {
        isHoveringInteractive = nextHover;
        ring.classList.toggle('is-hover', nextHover);
      }
    }

    document.addEventListener('pointermove', updatePosition, { passive: true });
    document.addEventListener('mousemove', updatePosition, { passive: true });

    document.addEventListener('pointerdown', (e) => {
      updatePosition(e);
      saveCursorPos();
      ring.classList.add('is-pressed');
    });

    document.addEventListener('pointerup', () => {
      ring.classList.remove('is-pressed');
      saveCursorPos();
    });

    document.addEventListener('click', saveCursorPos, true);
    window.addEventListener('pagehide', saveCursorPos);
    window.addEventListener('blur', () => ring.classList.remove('is-pressed'));

    document.addEventListener('mouseleave', () => {
      visible = false;
      dot.classList.remove('is-visible');
      ring.classList.remove('is-visible');
    });

    function animateRing() {
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) {
        ringX = mouseX;
        ringY = mouseY;
      } else {
        ringX += dx * 0.18;
        ringY += dy * 0.18;
      }
      ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      requestAnimationFrame(animateRing);
    }
    requestAnimationFrame(animateRing);
  }

  /* ---------- 4. Protect UI Icons & Logos (Non-Product Images Only) ---------- */
  function initAssetProtection() {
    const productImageSelector = '.product-photo-frame img, .product-photo-img, .qris-modal-img';

    document.addEventListener('contextmenu', (e) => {
      const target = e.target;
      if (!target || !target.closest) return;
      if (target.closest(productImageSelector)) return;
      if (target.tagName === 'IMG' || target.closest('svg') || target.closest('.nav-logo, .landing-logo-trigger, .checkout-logo, .chat-fab, .hero-section, .about-page')) {
        e.preventDefault();
      }
    });

    document.addEventListener('dragstart', (e) => {
      const target = e.target;
      if (!target || !target.closest) return;
      if (target.closest(productImageSelector)) return;
      if (target.tagName === 'IMG' || target.closest('svg')) {
        e.preventDefault();
      }
    });

    document.querySelectorAll('img').forEach((img) => {
      if (!img.matches(productImageSelector)) {
        img.setAttribute('draggable', 'false');
      }
    });
  }

  function init() {
    initSmoothScroll();
    initCursorFollower();
    observeReveals();
    initAssetProtection();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    observeReveals,
    stopScroll,
    startScroll,
    scrollToElement
  };
})();
