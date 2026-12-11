/* =========================================================
   SIRNA. — Checkout Page Controller
   Connected to Supabase (addresses, orders, order_items)
   with automatic local fallback when unconfigured
   ========================================================= */

(async () => {
  const store = window.SIRNA_STORE;
  const data = window.SIRNA_DATA;
  const sb = window.SIRNA_SUPABASE;
  const useSupabase = Boolean(sb && sb.isConfigured);

  const state = store.load();
  const checkoutItems = state.instantCheckoutItem
    ? [state.instantCheckoutItem]
    : state.cart.slice();

  let selectedShippingId = 'jnt';
  let discountAmount = 0;
  let activeUser = null;
  let defaultAddr = null;

  const fields = {
    country: document.getElementById('chkCountry'),
    firstName: document.getElementById('chkFirstName'),
    lastName: document.getElementById('chkLastName'),
    address: document.getElementById('chkAddress'),
    apartment: document.getElementById('chkApartment'),
    city: document.getElementById('chkCity'),
    province: document.getElementById('chkProvince'),
    postalCode: document.getElementById('chkPostalCode'),
    phone: document.getElementById('chkPhone')
  };

  const useDefaultCheck = document.getElementById('chkUseDefaultAddress');
  const defaultCheckLabel = document.getElementById('chkDefaultLabelText');

  function applyAddressToForm(addr) {
    if (!addr) {
      fields.firstName.value = '';
      fields.lastName.value = '';
      fields.address.value = '';
      fields.apartment.value = '';
      fields.city.value = '';
      fields.province.value = '';
      fields.postalCode.value = '';
      fields.phone.value = '';
      return;
    }
    fields.country.value = addr.country || 'Indonesia';
    fields.firstName.value = addr.firstName || '';
    fields.lastName.value = addr.lastName || '';
    fields.address.value = addr.address || '';
    fields.apartment.value = addr.apartment || '';
    fields.city.value = addr.city || '';
    fields.province.value = addr.province || '';
    fields.postalCode.value = addr.postalCode || '';
    fields.phone.value = addr.phone || '';
  }

  if (useSupabase) {
    const session = await sb.getSession();
    activeUser = session ? session.user : null;
    if (activeUser) {
      try {
        const addrs = await sb.getAddresses(activeUser.id);
        defaultAddr = addrs.find((a) => a.isDefault) || addrs[0] || null;
      } catch (err) {
        defaultAddr = null;
      }
    }
  } else {
    const addrs = state.addresses || [];
    if (state.user && state.user.isLoggedIn) {
      defaultAddr = addrs.find((a) => a.isDefault) || addrs[0] || null;
    }
  }

  const hasSavedAddress = Boolean(defaultAddr);

  if (defaultCheckLabel) {
    defaultCheckLabel.textContent = hasSavedAddress
      ? 'Use a default address'
      : 'Save this information for next time';
  }

  if (useDefaultCheck) {
    useDefaultCheck.checked = hasSavedAddress;
    if (hasSavedAddress) {
      applyAddressToForm(defaultAddr);
    }

    useDefaultCheck.addEventListener('change', () => {
      if (hasSavedAddress) {
        applyAddressToForm(useDefaultCheck.checked ? defaultAddr : null);
      }
    });
  }

  function renderSummaryItems() {
    const container = document.getElementById('summaryItems');
    const payNowBtn = document.getElementById('payNowBtn');
    if (!container) return;

    if (checkoutItems.length === 0) {
      container.innerHTML = `
        <div class="checkout-empty-box">
          <p>your cart is empty.</p>
          <a href="home.html#shop" class="nav-underline-link">return to shop</a>
        </div>
      `;
      if (payNowBtn) payNowBtn.disabled = true;
      return;
    }

    if (payNowBtn) payNowBtn.disabled = false;

    container.innerHTML = checkoutItems
      .map((item) => {
        const product = store.getProductById(item.productId);
        return `
          <div class="summary-item-row">
            <div class="summary-thumb-wrap">
              <img src="${product.thumbnail}" alt="${product.name}" />
              <span class="summary-qty-badge">${item.qty}</span>
            </div>
            <div>
              <div class="summary-item-name">${product.name}</div>
              <div class="summary-item-size">${item.size}</div>
            </div>
            <div class="summary-item-price">${store.formatIDR(product.price * item.qty)}</div>
          </div>
        `;
      })
      .join('');
  }

  function getSubtotal() {
    return checkoutItems.reduce((sum, item) => {
      const p = store.getProductById(item.productId);
      return sum + p.price * item.qty;
    }, 0);
  }

  function getShippingCost() {
    if (checkoutItems.length === 0) return 0;
    const method = data.shippingMethods.find((m) => m.id === selectedShippingId);
    return method ? method.price : 54000;
  }

  function renderTotals() {
    const subtotal = getSubtotal();
    const shipping = getShippingCost();
    const total = Math.max(0, subtotal - discountAmount + shipping);

    document.getElementById('summarySubtotal').textContent = store.formatIDR(subtotal);
    document.getElementById('summaryShipping').textContent = store.formatIDR(shipping);
    document.getElementById('summaryTotal').textContent = store.formatIDR(total);

    const discLine = document.getElementById('summaryDiscountLine');
    const discVal = document.getElementById('summaryDiscountVal');
    if (discountAmount > 0) {
      discLine.style.display = 'flex';
      discVal.textContent = '- ' + store.formatIDR(discountAmount);
    } else {
      discLine.style.display = 'none';
    }
  }

  document.querySelectorAll('input[name="shippingMethod"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      selectedShippingId = e.target.value;
      renderTotals();
    });
  });

  const discountBtn = document.getElementById('applyDiscountBtn');
  const discountInput = document.getElementById('discountCodeInput');
  const discountFeedback = document.getElementById('discountFeedback');

  if (discountBtn && discountInput) {
    discountBtn.addEventListener('click', () => {
      const code = discountInput.value.trim().toUpperCase();
      const subtotal = getSubtotal();
      if (code === 'SIRNA10' || code === 'SHIFT') {
        discountAmount = Math.round(subtotal * 0.1);
        discountFeedback.textContent = `code "${code}" applied (10% off).`;
      } else if (!code) {
        discountAmount = 0;
        discountFeedback.textContent = '';
      } else {
        discountAmount = 0;
        discountFeedback.textContent = 'invalid discount code. try SIRNA10.';
      }
      renderTotals();
    });
  }

  const backBtn = document.getElementById('checkoutBackBtn');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (document.referrer && document.referrer.indexOf(window.location.host) !== -1) {
        window.history.back();
      } else {
        window.location.href = 'home.html';
      }
    });
  }

  const payNowBtn = document.getElementById('payNowBtn');
  if (payNowBtn) {
    payNowBtn.addEventListener('click', async () => {
      if (checkoutItems.length === 0) return;

      if (!fields.address.value.trim() || !fields.city.value.trim() || !fields.phone.value.trim()) {
        window.SIRNA_UI.showToast('please complete your delivery address & phone');
        fields.address.focus();
        return;
      }

      const deliveryPayload = {
        country: fields.country.value,
        firstName: fields.firstName.value.trim(),
        lastName: fields.lastName.value.trim(),
        address: fields.address.value.trim(),
        apartment: fields.apartment.value.trim(),
        city: fields.city.value.trim(),
        province: fields.province.value.trim(),
        postalCode: fields.postalCode.value.trim(),
        phone: fields.phone.value.trim()
      };

      const paymentRadio = document.querySelector('input[name="paymentMethod"]:checked');
      const paymentMethod = paymentRadio ? paymentRadio.value : 'qris';

      if (useSupabase) {
        const originalHtml = payNowBtn.innerHTML;
        payNowBtn.disabled = true;
        payNowBtn.innerHTML = '<img src="icons/arrow loading.svg" alt="loading" class="btn-loading-arrow" />';

        try {
          if (activeUser && useDefaultCheck && useDefaultCheck.checked && !hasSavedAddress) {
            await sb.saveAddress(activeUser.id, deliveryPayload);
          }

          const subtotal = getSubtotal();
          const shippingCost = getShippingCost();
          const total = Math.max(0, subtotal - discountAmount + shippingCost);

          await sb.createOrder(
            activeUser ? activeUser.id : null,
            {
              shippingMethod: selectedShippingId,
              paymentMethod,
              subtotal,
              discount: discountAmount,
              shippingCost,
              total,
              deliveryAddress: deliveryPayload
            },
            checkoutItems
          );

          // Clear local cart / instant buy after DB order succeeds
          const latest = store.load();
          if (latest.instantCheckoutItem) {
            latest.instantCheckoutItem = null;
          } else {
            latest.cart = [];
          }
          store.save(latest);

          window.SIRNA_UI.showToast('order placed successfully!');
          setTimeout(() => {
            window.location.href = activeUser ? 'account.html#orders' : 'home.html';
          }, 700);
        } catch (err) {
          payNowBtn.innerHTML = originalHtml;
          payNowBtn.disabled = false;
          window.SIRNA_UI.showToast('order failed. please try again.');
        }
        return;
      }

      // Local fallback when Supabase key is not configured yet
      if (useDefaultCheck && useDefaultCheck.checked && !hasSavedAddress) {
        store.saveAddress(deliveryPayload);
      }

      window.SIRNA_UI.runButtonLoading(payNowBtn, () => {
        store.placeOrder(checkoutItems);
        window.SIRNA_UI.showToast('order placed successfully!');
        setTimeout(() => {
          const currentUser = store.load().user;
          window.location.href = currentUser && currentUser.isLoggedIn ? 'account.html#orders' : 'home.html';
        }, 700);
      }, 800);
    });
  }

  renderSummaryItems();
  renderTotals();
})();
