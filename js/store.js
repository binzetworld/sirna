/* =========================================================
   SIRNA. — Persistent Application Store (localStorage)
   Starts clean: empty cart, logged-out account, empty addresses & orders
   ========================================================= */

window.SIRNA_STORE = (() => {
  const KEY = 'sirna_web_state_v3';

  // Clear legacy local sessions from previous testing versions
  try {
    localStorage.removeItem('sirna_web_state_v1');
    localStorage.removeItem('sirna_web_state_v2');
  } catch (e) {
    // Ignore storage access errors
  }

  function getDefaultState() {
    const data = window.SIRNA_DATA;
    return {
      cart: [],
      instantCheckoutItem: null,
      user: Object.assign({}, data.defaultUser),
      accounts: [],
      addresses: [],
      orders: [],
      searchTags: data.defaultSearchTags.slice()
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return getDefaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(getDefaultState(), parsed);
    } catch (e) {
      return getDefaultState();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors
    }
    window.dispatchEvent(new CustomEvent('sirna:state-change', { detail: state }));
  }

  function getProductById(id) {
    return window.SIRNA_DATA.products.find((p) => p.id === id) || window.SIRNA_DATA.products[3];
  }

  function formatIDR(amount) {
    return 'IDR ' + Number(amount || 0).toLocaleString('en-US');
  }

  function getCartCount() {
    const state = load();
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartSubtotal() {
    const state = load();
    return state.cart.reduce((sum, item) => {
      const p = getProductById(item.productId);
      return sum + (p ? p.price * item.qty : 0);
    }, 0);
  }

  function addToCart(productId, size, qty) {
    const state = load();
    const existing = state.cart.find((item) => item.productId === productId && item.size === size);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({ productId, size, qty });
    }
    state.instantCheckoutItem = null;
    save(state);
    return state;
  }

  function updateCartItemQty(index, delta) {
    const state = load();
    if (!state.cart[index]) return state;
    const next = state.cart[index].qty + delta;
    if (next < 1) {
      state.cart.splice(index, 1);
    } else {
      state.cart[index].qty = next;
    }
    save(state);
    return state;
  }

  function removeCartItem(index) {
    const state = load();
    state.cart.splice(index, 1);
    save(state);
    return state;
  }

  function setInstantCheckout(productId, size, qty) {
    const state = load();
    state.instantCheckoutItem = { productId, size, qty };
    save(state);
  }

  function clearInstantCheckout() {
    const state = load();
    state.instantCheckoutItem = null;
    save(state);
  }

  function placeOrder(items) {
    const state = load();
    const today = new Date();
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const dateStr = `${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;

    items.forEach((item, idx) => {
      const p = getProductById(item.productId);
      state.orders.unshift({
        id: `ORD-${Date.now()}-${idx}`,
        date: dateStr,
        productId: item.productId,
        name: p.name,
        size: item.size,
        qty: item.qty,
        price: p.price * item.qty
      });
    });

    if (state.instantCheckoutItem) {
      state.instantCheckoutItem = null;
    } else {
      state.cart = [];
    }

    save(state);
    return state;
  }

  function updateUser(patch) {
    const state = load();
    state.user = Object.assign({}, state.user, patch);
    save(state);
    return state.user;
  }

  function registerLocalAccount({ firstName, lastName, email, password }) {
    const state = load();
    const normalized = email.trim().toLowerCase();
    const accounts = state.accounts || [];
    if (accounts.some((acc) => acc.email === normalized)) {
      return { error: 'this email is already registered. please sign in.' };
    }
    const newAccount = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalized,
      password
    };
    accounts.push(newAccount);
    state.accounts = accounts;
    state.user = {
      isLoggedIn: true,
      firstName: newAccount.firstName,
      lastName: newAccount.lastName,
      email: newAccount.email,
      passwordMasked: '*'.repeat(Math.max(8, password.length))
    };
    save(state);
    return { user: state.user };
  }

  function authenticateLocalAccount(email, password) {
    const state = load();
    const normalized = email.trim().toLowerCase();
    const accounts = state.accounts || [];
    const found = accounts.find((acc) => acc.email === normalized);
    if (!found) {
      return { error: 'account not found. please create an account first.' };
    }
    if (found.password !== password) {
      return { error: 'incorrect password. please try again.' };
    }
    state.user = {
      isLoggedIn: true,
      firstName: found.firstName,
      lastName: found.lastName,
      email: found.email,
      passwordMasked: '*'.repeat(Math.max(8, password.length))
    };
    save(state);
    return { user: state.user };
  }

  function hasLocalAccount(email) {
    const state = load();
    const normalized = email.trim().toLowerCase();
    return (state.accounts || []).some((acc) => acc.email === normalized);
  }

  function saveAddress(addressObj) {
    const state = load();
    if (addressObj.id) {
      const idx = state.addresses.findIndex((a) => a.id === addressObj.id);
      if (idx >= 0) {
        state.addresses[idx] = Object.assign({}, state.addresses[idx], addressObj);
      }
    } else {
      addressObj.id = 'addr-' + Date.now();
      addressObj.isDefault = state.addresses.length === 0;
      state.addresses.push(addressObj);
    }
    save(state);
    return state.addresses;
  }

  function setDefaultAddress(id) {
    const state = load();
    state.addresses = state.addresses.map((a) => Object.assign({}, a, { isDefault: a.id === id }));
    save(state);
    return state.addresses;
  }

  function removeSearchTag(tagText) {
    const state = load();
    state.searchTags = state.searchTags.filter((t) => t !== tagText);
    save(state);
    return state.searchTags;
  }

  function addSearchTag(tagText) {
    const cleaned = tagText.trim().toLowerCase();
    if (!cleaned) return;
    const state = load();
    state.searchTags = [cleaned, ...state.searchTags.filter((t) => t !== cleaned)].slice(0, 6);
    save(state);
  }

  return {
    load,
    save,
    getProductById,
    formatIDR,
    getCartCount,
    getCartSubtotal,
    addToCart,
    updateCartItemQty,
    removeCartItem,
    setInstantCheckout,
    clearInstantCheckout,
    placeOrder,
    updateUser,
    registerLocalAccount,
    authenticateLocalAccount,
    hasLocalAccount,
    saveAddress,
    setDefaultAddress,
    removeSearchTag,
    addSearchTag
  };
})();
