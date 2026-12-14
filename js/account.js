/* =========================================================
   SIRNA. — Account Dashboard Controller
   Connected to Supabase (profiles, addresses, orders, auth)
   with automatic local fallback when unconfigured
   ========================================================= */

(async () => {
  const store = window.SIRNA_STORE;
  const sb = window.SIRNA_SUPABASE;
  const useSupabase = Boolean(sb && sb.isConfigured);

  let currentUser = null;
  let currentProfile = null;
  let currentAddresses = [];
  let currentOrders = [];

  if (useSupabase) {
    const session = await sb.getSession();
    if (!session || !session.user) {
      window.location.href = 'login.html';
      return;
    }
    // Fetch fresh user object from Supabase Auth so user_metadata is always up-to-date
    const { data: userData } = await sb.client.auth.getUser();
    currentUser = (userData && userData.user) || session.user;
  } else {
    const initialState = store.load();
    if (!initialState.user || !initialState.user.isLoggedIn) {
      window.location.href = 'login.html';
      return;
    }
  }

  window.SIRNA_UI.mountShell({ navbar: true, chat: true });

  const tabBtns = document.querySelectorAll('[data-account-tab]');
  const panels = document.querySelectorAll('[data-account-panel]');

  function activateTab(tabName) {
    tabBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.accountTab === tabName);
    });
    panels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.accountPanel === tabName);
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.accountTab;
      activateTab(tab);
      window.location.hash = tab;
    });
  });

  function setLoading(buttonEl, isLoading) {
    if (isLoading) {
      buttonEl.dataset.originalHtml = buttonEl.innerHTML;
      buttonEl.disabled = true;
      buttonEl.innerHTML = '<img src="icons/arrow loading.svg" alt="loading" class="btn-loading-arrow" />';
    } else {
      buttonEl.innerHTML = buttonEl.dataset.originalHtml || buttonEl.textContent;
      buttonEl.disabled = false;
    }
  }

  function renderProfile() {
    const user = useSupabase
      ? {
          firstName: currentProfile ? currentProfile.first_name : '',
          lastName: currentProfile ? currentProfile.last_name : '',
          email: currentProfile ? currentProfile.email : currentUser.email,
          passwordMasked: '*************'
        }
      : store.load().user;

    const fullName = `${user.firstName} ${user.lastName}`.trim() || 'profile';
    document.getElementById('sidebarUserName').textContent = fullName;
    document.getElementById('profileFirstName').value = user.firstName || '';
    document.getElementById('profileLastName').value = user.lastName || '';
    document.getElementById('profileEmail').value = user.email || '';
    document.getElementById('profilePassword').value = user.passwordMasked || '*************';
  }

  function renderAddresses() {
    const container = document.getElementById('addressList');
    const editBtn = document.getElementById('openEditAddressBtn');
    const addresses = useSupabase ? currentAddresses : (store.load().addresses || []);

    if (addresses.length === 0) {
      container.innerHTML = '<p class="order-empty">you haven\'t saved any address yet.</p>';
      if (editBtn) editBtn.style.display = 'none';
      return;
    }

    if (editBtn) editBtn.style.display = 'inline-flex';

    container.innerHTML = addresses
      .map(
        (addr) => `
        <div class="address-card" data-address-id="${addr.id}">
          <div class="address-card-header">
            <span class="address-card-name">${addr.firstName} ${addr.lastName}</span>
            ${
              addr.isDefault
                ? '<span class="address-default-badge">default</span>'
                : `<button type="button" class="address-set-default-btn" data-set-default="${addr.id}">set as default</button>`
            }
          </div>
          <div class="address-lines">
            <div>${addr.phone}</div>
            <div>${addr.address}${addr.apartment ? ' ' + addr.apartment : ''}</div>
            <div>${addr.city}</div>
            <div>${addr.province} ${addr.postalCode}</div>
            <div>${addr.country}</div>
          </div>
        </div>
      `
      )
      .join('');
  }

  function renderOrders() {
    const container = document.getElementById('orderList');
    const localOrders = store.load().orders || [];
    const orders = useSupabase
      ? (currentOrders.length > 0 ? currentOrders : localOrders)
      : localOrders;

    if (orders.length === 0) {
      container.innerHTML = `<p class="order-empty">you haven't placed any orders yet.</p>`;
      return;
    }

    container.innerHTML = orders
      .map((order) => {
        const product = store.getProductById(order.productId);
        return `
          <div class="order-row">
            <div class="order-date">${order.date}</div>
            <a href="product.html?id=${encodeURIComponent(product.id)}" class="order-thumb-wrap">
              <img src="${product.thumbnail}" alt="${order.name}" />
              <span class="order-qty-badge">${order.qty}</span>
            </a>
            <div>
              <a href="product.html?id=${encodeURIComponent(product.id)}" class="order-item-name">${order.name}</a>
              <div class="order-item-size">${order.size}</div>
            </div>
            <div class="order-price">${store.formatIDR(order.price)}</div>
          </div>
        `;
      })
      .join('');
  }

  document.getElementById('signOutBtn').addEventListener('click', async () => {
    if (useSupabase) {
      await sb.signOut();
    } else {
      store.updateUser({ isLoggedIn: false });
    }
    window.location.href = 'login.html';
  });

  function openModal(id) {
    document.getElementById(id).classList.add('is-open');
    if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.stopScroll();
  }

  function closeModal(id) {
    document.getElementById(id).classList.remove('is-open');
    if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.startScroll();
  }

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        backdrop.classList.remove('is-open');
        if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.startScroll();
      }
    });
  });

  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.togglePassword);
      if (!target) return;
      const isPwd = target.type === 'password';
      target.type = isPwd ? 'text' : 'password';
      btn.textContent = isPwd ? 'hide' : 'show';
    });
  });

  // Edit Profile Modal
  document.getElementById('openEditProfileBtn').addEventListener('click', () => {
    const first = useSupabase ? (currentProfile?.first_name || '') : (store.load().user.firstName || '');
    const last = useSupabase ? (currentProfile?.last_name || '') : (store.load().user.lastName || '');
    document.getElementById('editFirstName').value = first;
    document.getElementById('editLastName').value = last;
    openModal('editProfileModal');
  });

  const editProfileForm = document.getElementById('editProfileForm');
  const saveProfileBtn = document.getElementById('saveProfileBtn');
  editProfileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const firstName = document.getElementById('editFirstName').value.trim();
    const lastName = document.getElementById('editLastName').value.trim();
    if (!firstName || !lastName) {
      window.SIRNA_UI.showToast('first name and last name are required');
      return;
    }

    if (useSupabase) {
      setLoading(saveProfileBtn, true);
      try {
        await sb.upsertProfile(currentUser.id, firstName, lastName, currentUser.email || '');
        currentProfile = { id: currentUser.id, first_name: firstName, last_name: lastName, email: currentUser.email || '' };
        renderProfile();
        setLoading(saveProfileBtn, false);
        closeModal('editProfileModal');
        window.SIRNA_UI.showToast('profile updated!');
      } catch (err) {
        setLoading(saveProfileBtn, false);
        window.SIRNA_UI.showToast('failed to update profile.');
      }
      return;
    }

    window.SIRNA_UI.runButtonLoading(saveProfileBtn, () => {
      store.updateUser({ firstName, lastName });
      renderProfile();
      closeModal('editProfileModal');
      window.SIRNA_UI.showToast('profile updated!');
    });
  });

  // Change Password Modal
  document.getElementById('openChangePasswordBtn').addEventListener('click', () => {
    document.getElementById('newPassword').value = '';
    document.getElementById('retypeNewPassword').value = '';
    openModal('changePasswordModal');
  });

  const changePwdForm = document.getElementById('changePasswordForm');
  const savePasswordBtn = document.getElementById('savePasswordBtn');
  changePwdForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const p1 = document.getElementById('newPassword').value;
    const p2 = document.getElementById('retypeNewPassword').value;
    if (!p1 || p1.length < 6) {
      window.SIRNA_UI.showToast('password must be at least 6 characters');
      return;
    }
    if (p1 !== p2) {
      window.SIRNA_UI.showToast('passwords do not match');
      return;
    }

    if (useSupabase) {
      setLoading(savePasswordBtn, true);
      try {
        const { error } = await sb.updatePassword(p1);
        setLoading(savePasswordBtn, false);
        if (error) {
          window.SIRNA_UI.showToast(error.message.toLowerCase());
          return;
        }
        closeModal('changePasswordModal');
        window.SIRNA_UI.showToast('password updated!');
      } catch (err) {
        setLoading(savePasswordBtn, false);
        window.SIRNA_UI.showToast('failed to update password.');
      }
      return;
    }

    window.SIRNA_UI.runButtonLoading(savePasswordBtn, () => {
      store.updateUser({ passwordMasked: '*'.repeat(Math.max(8, p1.length)) });
      renderProfile();
      closeModal('changePasswordModal');
      window.SIRNA_UI.showToast('password updated!');
    });
  });

  // Address Modal (Edit & Add New)
  let editingAddressId = null;

  function openAddressModal(mode) {
    const titleEl = document.getElementById('addressModalTitle');
    if (mode === 'edit') {
      const addresses = useSupabase ? currentAddresses : (store.load().addresses || []);
      const current = addresses.find((a) => a.isDefault) || addresses[0];
      editingAddressId = current ? current.id : null;
      titleEl.textContent = 'edit address';
      if (current) {
        document.getElementById('addrCountry').value = current.country || 'Indonesia';
        document.getElementById('addrFirstName').value = current.firstName || '';
        document.getElementById('addrLastName').value = current.lastName || '';
        document.getElementById('addrStreet').value = current.address || '';
        document.getElementById('addrApartment').value = current.apartment || '';
        document.getElementById('addrCity').value = current.city || '';
        document.getElementById('addrProvince').value = current.province || '';
        document.getElementById('addrPostal').value = current.postalCode || '';
        document.getElementById('addrPhone').value = current.phone || '';
      }
    } else {
      editingAddressId = null;
      titleEl.textContent = 'add new address';
      document.getElementById('addrCountry').value = 'Indonesia';
      document.getElementById('addrFirstName').value = '';
      document.getElementById('addrLastName').value = '';
      document.getElementById('addrStreet').value = '';
      document.getElementById('addrApartment').value = '';
      document.getElementById('addrCity').value = '';
      document.getElementById('addrProvince').value = '';
      document.getElementById('addrPostal').value = '';
      document.getElementById('addrPhone').value = '';
    }
    openModal('addressModal');
  }

  document.getElementById('openEditAddressBtn').addEventListener('click', () => openAddressModal('edit'));
  document.getElementById('openAddAddressBtn').addEventListener('click', () => openAddressModal('add'));

  document.getElementById('addressList').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-set-default]');
    if (!btn) return;
    if (useSupabase) {
      try {
        currentAddresses = await sb.setDefaultAddress(currentUser.id, btn.dataset.setDefault);
        renderAddresses();
        window.SIRNA_UI.showToast('default address updated');
      } catch (err) {
        window.SIRNA_UI.showToast('failed to update default address');
      }
      return;
    }
    store.setDefaultAddress(btn.dataset.setDefault);
    renderAddresses();
    window.SIRNA_UI.showToast('default address updated');
  });

  const addressForm = document.getElementById('addressForm');
  const saveAddressBtn = document.getElementById('saveAddressBtn');
  addressForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      id: editingAddressId,
      country: document.getElementById('addrCountry').value,
      firstName: document.getElementById('addrFirstName').value.trim(),
      lastName: document.getElementById('addrLastName').value.trim(),
      address: document.getElementById('addrStreet').value.trim(),
      apartment: document.getElementById('addrApartment').value.trim(),
      city: document.getElementById('addrCity').value.trim(),
      province: document.getElementById('addrProvince').value.trim(),
      postalCode: document.getElementById('addrPostal').value.trim(),
      phone: document.getElementById('addrPhone').value.trim()
    };

    if (!payload.address || !payload.city || !payload.phone) {
      window.SIRNA_UI.showToast('please complete address, city, and phone');
      return;
    }

    if (useSupabase) {
      setLoading(saveAddressBtn, true);
      try {
        currentAddresses = await sb.saveAddress(currentUser.id, payload);
        renderAddresses();
        setLoading(saveAddressBtn, false);
        closeModal('addressModal');
        window.SIRNA_UI.showToast('address saved!');
      } catch (err) {
        setLoading(saveAddressBtn, false);
        window.SIRNA_UI.showToast('failed to save address.');
      }
      return;
    }

    window.SIRNA_UI.runButtonLoading(saveAddressBtn, () => {
      store.saveAddress(payload);
      renderAddresses();
      closeModal('addressModal');
      window.SIRNA_UI.showToast('address saved!');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.is-open').forEach((m) => m.classList.remove('is-open'));
      if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.startScroll();
    }
  });

  // Load initial data from Supabase independently so one table error never hides profile
  if (useSupabase) {
    const [profileRes, addrRes, orderRes] = await Promise.allSettled([
      sb.getProfile(currentUser),
      sb.getAddresses(currentUser.id),
      sb.getOrders(currentUser.id)
    ]);

    if (profileRes.status === 'fulfilled') {
      currentProfile = profileRes.value;
    } else {
      const meta = currentUser.user_metadata || {};
      currentProfile = {
        id: currentUser.id,
        first_name: meta.first_name || '',
        last_name: meta.last_name || '',
        email: currentUser.email || ''
      };
    }

    currentAddresses = addrRes.status === 'fulfilled' ? addrRes.value : [];
    currentOrders = orderRes.status === 'fulfilled' ? orderRes.value : [];
  }

  renderProfile();
  renderAddresses();
  renderOrders();

  const initialHash = window.location.hash.replace('#', '');
  if (['profile', 'orders', 'address'].includes(initialHash)) {
    activateTab(initialHash);
  } else {
    activateTab('profile');
  }
})();
