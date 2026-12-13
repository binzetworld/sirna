/* =========================================================
   SIRNA. — Shared UI Shell Controller
   - Navbar slides down from top when entering homepage from landingpage
   - Navbar sirna. logo returns to index.html (landing page)
   - Horizontal wheel + drag scrolling in Search results strip
   - Smooth slide-in & slide-out Cart Drawer + Live Chat
   ========================================================= */

window.SIRNA_UI = (() => {
  let toastContainer = null;

  function showToast(message) {
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.className = 'toast-container';
      document.body.appendChild(toastContainer);
    }
    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.textContent = message;
    toastContainer.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('is-visible'));
    setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => toast.remove(), 220);
    }, 2400);
  }

  function runButtonLoading(buttonEl, onComplete, duration = 650) {
    if (!buttonEl || buttonEl.dataset.loading === 'true') return;
    const originalHtml = buttonEl.innerHTML;
    buttonEl.dataset.loading = 'true';
    buttonEl.disabled = true;
    buttonEl.innerHTML = '<img src="icons/arrow loading.svg" alt="loading" class="btn-loading-arrow" />';

    setTimeout(() => {
      buttonEl.innerHTML = originalHtml;
      buttonEl.disabled = false;
      buttonEl.dataset.loading = 'false';
      if (typeof onComplete === 'function') onComplete();
    }, duration);
  }

  function updateNavbarCartBadges() {
    const count = window.SIRNA_STORE.getCartCount();
    document.querySelectorAll('[data-cart-badge]').forEach((badge) => {
      badge.textContent = count;
      badge.classList.toggle('is-empty', count <= 0);
    });
  }

  function getAccountHref() {
    const state = window.SIRNA_STORE.load();
    return state.user && state.user.isLoggedIn ? 'account.html' : 'login.html';
  }

  function mountShell(options = {}) {
    const showNavbar = options.navbar !== false;
    const showChat = options.chat !== false;

    if (showNavbar) {
      const fromLanding = sessionStorage.getItem('sirna_from_landing') === '1';
      if (fromLanding) {
        sessionStorage.removeItem('sirna_from_landing');
      }

      const headerHtml = `
        <header class="navbar${fromLanding ? ' is-entering' : ''}" id="sirnaNavbar">
          <div class="navbar-inner">
            <button type="button" class="hamburger-btn" id="sirnaHamburger" aria-label="Toggle navigation" aria-expanded="false">
              <span></span>
              <span></span>
              <span></span>
            </button>

            <nav class="nav-group nav-left" aria-label="Primary navigation">
              <a href="home.html" class="nav-link">home</a>
              <a href="home.html#shop" class="nav-link">shop</a>
              <a href="about.html" class="nav-link">about</a>
            </nav>

            <a href="index.html" class="nav-logo" aria-label="Return to sirna. landing page">
              <img src="icons/sirna.svg" alt="sirna." />
            </a>

            <nav class="nav-group nav-right" aria-label="Utility navigation">
              <button type="button" class="nav-link nav-link-desktop" id="sirnaSearchTrigger">search</button>
              <button type="button" class="nav-link cart-trigger" id="sirnaCartTrigger" aria-label="Open cart">
                cart
                <span class="cart-badge is-empty" data-cart-badge>0</span>
              </button>
              <a href="${getAccountHref()}" class="nav-link nav-link-desktop" data-account-link>account</a>
            </nav>
          </div>
        </header>

        <div class="mobile-menu" id="sirnaMobileMenu" aria-hidden="true">
          <a href="home.html" class="nav-link">home</a>
          <a href="home.html#shop" class="nav-link">shop</a>
          <a href="about.html" class="nav-link">about</a>
          <button type="button" class="nav-link" id="sirnaMobileSearch">search</button>
          <a href="${getAccountHref()}" class="nav-link" data-account-link>account</a>
        </div>
      `;
      document.body.insertAdjacentHTML('afterbegin', headerHtml);

      if (fromLanding) {
        const navEl = document.getElementById('sirnaNavbar');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (navEl) navEl.classList.remove('is-entering');
          });
        });
      }
    }

    const overlaysHtml = `
      <div class="search-overlay" id="sirnaSearchOverlay" role="dialog" aria-modal="true" aria-label="Search catalog">
        <div class="search-shell">
          <div class="search-input-bar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="11" cy="11" r="7.5"></circle>
              <line x1="16.5" y1="16.5" x2="21" y2="21"></line>
            </svg>
            <input type="text" id="sirnaSearchInput" placeholder="search.." autocomplete="off" />
          </div>
          <div class="search-results-strip" id="sirnaSearchResults"></div>
          <div class="search-tags" id="sirnaSearchTags"></div>
        </div>
      </div>

      <div class="cart-backdrop" id="sirnaCartBackdrop" role="dialog" aria-modal="true" aria-label="Your cart">
        <aside class="cart-drawer">
          <button type="button" class="cart-drawer-close" id="sirnaCartClose" aria-label="Close cart">&times;</button>
          <div class="cart-drawer-header">
            <h2 class="cart-drawer-title">your cart</h2>
          </div>
          <div class="cart-items-list" id="sirnaCartItems"></div>
          <div class="cart-drawer-footer">
            <div class="cart-subtotal-row">
              <span class="cart-subtotal-label">subtotal</span>
              <span class="cart-subtotal-value" id="sirnaCartSubtotal">IDR 0</span>
            </div>
            <p class="cart-shipping-note">shipping calculated at checkout.</p>
            <button type="button" class="cart-checkout-btn" id="sirnaProceedCheckout">proceed to check out :o</button>
          </div>
        </aside>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', overlaysHtml);

    if (showChat) {
      const chatHtml = `
        <div class="chat-popup" id="sirnaChatPopup" role="dialog" aria-label="Live support chat">
          <div class="chat-popup-header">
            <h3 class="chat-popup-title">support.</h3>
            <button type="button" class="chat-popup-close" id="sirnaChatClose" aria-label="Close support chat">&times;</button>
          </div>
          <div class="chat-messages-box" id="sirnaChatMessages">
            <div class="chat-msg chat-msg--bot">hi! ask anything about sirna. — sizing, shipping, or stock.</div>
          </div>
          <form class="chat-input-form" id="sirnaChatForm">
            <input type="text" id="sirnaChatInput" placeholder="type something.." autocomplete="off" />
            <button type="submit">send</button>
          </form>
        </div>

        <button type="button" class="chat-fab" id="sirnaChatFab" aria-label="Toggle live chat">
          <img src="icons/chat.svg" alt="chat" class="chat-icon-bubble" />
          <img src="icons/arrow loading.svg" alt="close chat" class="chat-icon-arrow" />
        </button>
      `;
      document.body.insertAdjacentHTML('beforeend', chatHtml);
      bindChatEvents();
    }

    bindNavbarEvents();
    bindSearchEvents();
    bindCartEvents();
    updateNavbarCartBadges();

    window.addEventListener('sirna:state-change', () => {
      updateNavbarCartBadges();
      renderCartDrawer();
      if (!(window.SIRNA_SUPABASE && window.SIRNA_SUPABASE.isConfigured)) {
        document.querySelectorAll('[data-account-link]').forEach((a) => {
          a.setAttribute('href', getAccountHref());
        });
      }
    });

    // Keep navbar account link synchronized with Supabase Auth session
    if (window.SIRNA_SUPABASE && window.SIRNA_SUPABASE.isConfigured) {
      const syncAuthLinks = (isSignedIn) => {
        const href = isSignedIn ? 'account.html' : 'login.html';
        document.querySelectorAll('[data-account-link]').forEach((a) => {
          a.setAttribute('href', href);
        });
      };

      window.SIRNA_SUPABASE.getSession().then((session) => syncAuthLinks(Boolean(session && session.user)));
      window.SIRNA_SUPABASE.client.auth.onAuthStateChange((_event, session) => {
        syncAuthLinks(Boolean(session && session.user));
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeSearch();
        closeCart();
        closeChat();
      }
    });
  }

  function bindNavbarEvents() {
    const hamburger = document.getElementById('sirnaHamburger');
    const mobileMenu = document.getElementById('sirnaMobileMenu');
    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', () => {
        const isOpen = !mobileMenu.classList.contains('is-open');
        mobileMenu.classList.toggle('is-open', isOpen);
        hamburger.classList.toggle('is-open', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
        mobileMenu.setAttribute('aria-hidden', String(!isOpen));
      });
    }

    const searchBtn = document.getElementById('sirnaSearchTrigger');
    const mobileSearchBtn = document.getElementById('sirnaMobileSearch');
    if (searchBtn) searchBtn.addEventListener('click', openSearch);
    if (mobileSearchBtn) {
      mobileSearchBtn.addEventListener('click', () => {
        if (mobileMenu) mobileMenu.classList.remove('is-open');
        if (hamburger) hamburger.classList.remove('is-open');
        openSearch();
      });
    }

    const cartBtn = document.getElementById('sirnaCartTrigger');
    if (cartBtn) cartBtn.addEventListener('click', openCart);
  }

  /* ---------- Search Overlay (Smooth Inertia Horizontal Scroll) ---------- */
  let searchScrollTarget = 0;
  let searchScrollCurrent = 0;
  let searchScrollRaf = null;

  function stepSearchSmoothScroll() {
    const strip = document.getElementById('sirnaSearchResults');
    if (!strip) {
      searchScrollRaf = null;
      return;
    }
    const diff = searchScrollTarget - searchScrollCurrent;
    if (Math.abs(diff) < 0.35) {
      searchScrollCurrent = searchScrollTarget;
      strip.scrollLeft = searchScrollCurrent;
      searchScrollRaf = null;
      return;
    }
    searchScrollCurrent += diff * 0.12;
    strip.scrollLeft = searchScrollCurrent;
    searchScrollRaf = requestAnimationFrame(stepSearchSmoothScroll);
  }

  function animateSearchScrollTo(targetX) {
    const strip = document.getElementById('sirnaSearchResults');
    if (!strip) return;
    const maxScroll = Math.max(0, strip.scrollWidth - strip.clientWidth);
    searchScrollTarget = Math.max(0, Math.min(maxScroll, targetX));
    if (!searchScrollRaf) {
      searchScrollCurrent = strip.scrollLeft;
      searchScrollRaf = requestAnimationFrame(stepSearchSmoothScroll);
    }
  }

  function resetSearchScroll() {
    const strip = document.getElementById('sirnaSearchResults');
    if (searchScrollRaf) {
      cancelAnimationFrame(searchScrollRaf);
      searchScrollRaf = null;
    }
    searchScrollTarget = 0;
    searchScrollCurrent = 0;
    if (strip) strip.scrollLeft = 0;
  }

  function openSearch() {
    const overlay = document.getElementById('sirnaSearchOverlay');
    const input = document.getElementById('sirnaSearchInput');
    if (!overlay) return;
    overlay.classList.add('is-open');
    if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.stopScroll();
    renderSearchResults(input.value);
    renderSearchTags();
    resetSearchScroll();
    setTimeout(() => input.focus(), 60);
  }

  function closeSearch() {
    const overlay = document.getElementById('sirnaSearchOverlay');
    if (!overlay || !overlay.classList.contains('is-open')) return;
    overlay.classList.remove('is-open');
    if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.startScroll();
  }

  function renderSearchResults(query = '') {
    const container = document.getElementById('sirnaSearchResults');
    if (!container) return;
    const q = query.trim().toLowerCase();
    const list = window.SIRNA_DATA.products.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    if (list.length === 0) {
      container.innerHTML = `<div class="search-empty">no items found for "${query}".</div>`;
      resetSearchScroll();
      return;
    }

    container.innerHTML = list
      .map(
        (p) => `
        <a href="product.html?id=${encodeURIComponent(p.id)}" class="search-card" draggable="false">
          <div class="search-card-media">
            <img src="${p.thumbnail}" alt="${p.name}" draggable="false" />
          </div>
          <div class="search-card-name">${p.name}</div>
          <div class="search-card-price">${window.SIRNA_STORE.formatIDR(p.price)}</div>
        </a>
      `
      )
      .join('');
    resetSearchScroll();
  }

  function renderSearchTags() {
    const container = document.getElementById('sirnaSearchTags');
    if (!container) return;
    const tags = window.SIRNA_STORE.load().searchTags || [];
    container.innerHTML = tags
      .map(
        (tag) => `
        <span class="search-tag">
          <span class="search-tag-text" data-search-tag="${tag}">${tag}</span>
          <button type="button" class="search-tag-remove" data-remove-tag="${tag}" aria-label="Remove ${tag}">&times;</button>
        </span>
      `
      )
      .join('');
  }

  function bindSearchEvents() {
    const overlay = document.getElementById('sirnaSearchOverlay');
    const input = document.getElementById('sirnaSearchInput');
    const strip = document.getElementById('sirnaSearchResults');
    const tagsContainer = document.getElementById('sirnaSearchTags');
    if (!overlay || !input || !strip) return;

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeSearch();
    });

    input.addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && input.value.trim()) {
        window.SIRNA_STORE.addSearchTag(input.value);
        renderSearchTags();
      }
    });

    // Smooth inertia horizontal scroll on mouse wheel
    strip.addEventListener(
      'wheel',
      (e) => {
        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        if (delta !== 0) {
          e.preventDefault();
          const base = searchScrollRaf ? searchScrollTarget : strip.scrollLeft;
          animateSearchScrollTo(base + delta * 1.25);
        }
      },
      { passive: false }
    );

    // Smooth click-and-drag with momentum glide
    let isDown = false;
    let startX = 0;
    let scrollStart = 0;
    let lastX = 0;
    let velocity = 0;
    let didDrag = false;

    strip.addEventListener('mousedown', (e) => {
      isDown = true;
      didDrag = false;
      startX = e.pageX - strip.offsetLeft;
      lastX = startX;
      velocity = 0;
      scrollStart = strip.scrollLeft;
      searchScrollTarget = scrollStart;
      searchScrollCurrent = scrollStart;
      strip.classList.add('is-dragging');
    });

    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      strip.classList.remove('is-dragging');
      if (Math.abs(velocity) > 1.5) {
        animateSearchScrollTo(strip.scrollLeft - velocity * 10);
      }
    });

    strip.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const x = e.pageX - strip.offsetLeft;
      velocity = x - lastX;
      lastX = x;
      const walk = (x - startX) * 1.15;
      if (Math.abs(walk) > 6) didDrag = true;
      animateSearchScrollTo(scrollStart - walk);
    });

    strip.addEventListener('click', (e) => {
      if (didDrag) {
        e.preventDefault();
        didDrag = false;
      }
    });

    tagsContainer.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-remove-tag]');
      if (removeBtn) {
        window.SIRNA_STORE.removeSearchTag(removeBtn.dataset.removeTag);
        renderSearchTags();
        return;
      }
      const tagText = e.target.closest('[data-search-tag]');
      if (tagText) {
        input.value = tagText.dataset.searchTag;
        renderSearchResults(input.value);
        input.focus();
      }
    });
  }

  /* ---------- Cart Slide-Over Drawer (Smooth Slide-In & Slide-Out) ---------- */
  function openCart() {
    renderCartDrawer();
    const backdrop = document.getElementById('sirnaCartBackdrop');
    if (!backdrop) return;
    backdrop.classList.add('is-open');
    if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.stopScroll();
  }

  function closeCart() {
    const backdrop = document.getElementById('sirnaCartBackdrop');
    if (!backdrop || !backdrop.classList.contains('is-open')) return;
    backdrop.classList.remove('is-open');
    if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.startScroll();
  }

  function renderCartDrawer() {
    const listEl = document.getElementById('sirnaCartItems');
    const subtotalEl = document.getElementById('sirnaCartSubtotal');
    const checkoutBtn = document.getElementById('sirnaProceedCheckout');
    if (!listEl || !subtotalEl) return;

    const state = window.SIRNA_STORE.load();
    const cart = state.cart || [];

    if (cart.length === 0) {
      listEl.innerHTML = '<p class="cart-empty-state">your cart is currently empty.</p>';
      subtotalEl.textContent = 'IDR 0';
      if (checkoutBtn) checkoutBtn.disabled = true;
      return;
    }

    if (checkoutBtn) checkoutBtn.disabled = false;

    listEl.innerHTML = cart
      .map((item, idx) => {
        const product = window.SIRNA_STORE.getProductById(item.productId);
        const linePrice = product.price * item.qty;
        return `
          <div class="cart-item-row">
            <a href="product.html?id=${encodeURIComponent(product.id)}" class="cart-item-thumb">
              <img src="${product.thumbnail}" alt="${product.name}" />
            </a>
            <div class="cart-item-meta">
              <div>
                <a href="product.html?id=${encodeURIComponent(product.id)}" class="cart-item-name">${product.name}</a>
                <div class="cart-item-size">size: <strong>${item.size}</strong></div>
              </div>
              <div class="cart-item-stepper">
                <button type="button" data-cart-dec="${idx}" aria-label="Decrease quantity">-</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-inc="${idx}" aria-label="Increase quantity">+</button>
              </div>
            </div>
            <div class="cart-item-right">
              <span class="cart-item-price">${window.SIRNA_STORE.formatIDR(linePrice)}</span>
              <button type="button" class="cart-item-remove" data-cart-remove="${idx}">remove</button>
            </div>
          </div>
        `;
      })
      .join('');

    subtotalEl.textContent = window.SIRNA_STORE.formatIDR(window.SIRNA_STORE.getCartSubtotal());
  }

  function bindCartEvents() {
    const backdrop = document.getElementById('sirnaCartBackdrop');
    const closeBtn = document.getElementById('sirnaCartClose');
    const listEl = document.getElementById('sirnaCartItems');
    const checkoutBtn = document.getElementById('sirnaProceedCheckout');
    if (!backdrop) return;

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeCart();
    });
    if (closeBtn) closeBtn.addEventListener('click', closeCart);

    if (listEl) {
      listEl.addEventListener('click', (e) => {
        const dec = e.target.closest('[data-cart-dec]');
        if (dec) {
          window.SIRNA_STORE.updateCartItemQty(Number(dec.dataset.cartDec), -1);
          return;
        }
        const inc = e.target.closest('[data-cart-inc]');
        if (inc) {
          window.SIRNA_STORE.updateCartItemQty(Number(inc.dataset.cartInc), 1);
          return;
        }
        const rem = e.target.closest('[data-cart-remove]');
        if (rem) {
          window.SIRNA_STORE.removeCartItem(Number(rem.dataset.cartRemove));
        }
      });
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        window.SIRNA_STORE.clearInstantCheckout();
        window.location.href = 'checkout.html';
      });
    }
  }

  /* ---------- Live Chat Widget ---------- */
  function toggleChat(forceState) {
    const popup = document.getElementById('sirnaChatPopup');
    const fab = document.getElementById('sirnaChatFab');
    if (!popup || !fab) return;
    const isOpen = typeof forceState === 'boolean' ? forceState : !popup.classList.contains('is-open');
    popup.classList.toggle('is-open', isOpen);
    fab.classList.toggle('is-open', isOpen);
    if (isOpen) {
      const input = document.getElementById('sirnaChatInput');
      if (input) setTimeout(() => input.focus(), 60);
    }
  }

  function closeChat() {
    toggleChat(false);
  }

  function bindChatEvents() {
    const fab = document.getElementById('sirnaChatFab');
    const closeBtn = document.getElementById('sirnaChatClose');
    const form = document.getElementById('sirnaChatForm');
    const input = document.getElementById('sirnaChatInput');
    const box = document.getElementById('sirnaChatMessages');

    if (fab) fab.addEventListener('click', () => toggleChat());
    if (closeBtn) closeBtn.addEventListener('click', () => toggleChat(false));

    if (form && input && box) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;

        const userMsg = document.createElement('div');
        userMsg.className = 'chat-msg chat-msg--user';
        userMsg.textContent = text;
        box.appendChild(userMsg);
        input.value = '';
        box.scrollTop = box.scrollHeight;

        setTimeout(() => {
          const reply = document.createElement('div');
          reply.className = 'chat-msg chat-msg--bot';
          const lower = text.toLowerCase();
          if (lower.includes('size') || lower.includes('ukur')) {
            reply.textContent = 'all tops come in s\u2013xl (relaxed fit), and pants/jeans in 30\u201336. check the size chart link on any product page!';
          } else if (lower.includes('ship') || lower.includes('ongkir') || lower.includes('kirim')) {
            reply.textContent = 'we ship nationwide via j&t, sicepat, and jne \u2014 shipping is calculated at checkout.';
          } else {
            reply.textContent = 'got it! our team will follow up with you shortly.';
          }
          box.appendChild(reply);
          box.scrollTop = box.scrollHeight;
        }, 420);
      });
    }
  }

  return {
    mountShell,
    showToast,
    runButtonLoading,
    openCart,
    closeCart,
    openSearch,
    closeSearch
  };
})();
