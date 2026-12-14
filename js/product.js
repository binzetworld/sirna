/* =========================================================
   SIRNA. — Product Detail Page Controller
   Supports all 8 catalog items via ?id=... (default: fana-shirt)
   Starts qty at 1; selected size displays just "M" (not "select size: M")
   ========================================================= */

(() => {
  window.SIRNA_UI.mountShell({ navbar: true, chat: true });

  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id') || 'fana-shirt';
  const product = window.SIRNA_STORE.getProductById(productId);

  document.title = `sirna. — ${product.name}`;

  // Populate Gallery with staggered reveal + mobile horizontal pagination indicator
  const galleryEl = document.getElementById('productGallery');
  const galleryBarsEl = document.getElementById('galleryBars');
  const galleryCounterEl = document.getElementById('galleryCounter');

  if (galleryEl) {
    galleryEl.innerHTML = product.images
      .map(
        (img, idx) => `
        <div class="product-photo-frame ${img.isCutout ? 'product-photo-frame--cutout' : 'product-photo-frame--editorial'}" data-reveal style="--stagger: ${idx};">
          <img src="${img.src}" alt="${img.alt}" class="product-photo-img" />
        </div>
      `
      )
      .join('');

    if (galleryBarsEl && galleryCounterEl) {
      const total = product.images.length;
      galleryBarsEl.innerHTML = product.images
        .map(
          (_img, idx) =>
            `<button type="button" class="gallery-bar-btn${idx === 0 ? ' is-active' : ''}" data-slide-index="${idx}" aria-label="View photo ${idx + 1}"></button>`
        )
        .join('');
      galleryCounterEl.textContent = `1 / ${total}`;

      const barBtns = galleryBarsEl.querySelectorAll('.gallery-bar-btn');
      const slides = galleryEl.querySelectorAll('.product-photo-frame');

      function setActiveSlideIndicator(index) {
        const clamped = Math.max(0, Math.min(total - 1, index));
        barBtns.forEach((b, i) => b.classList.toggle('is-active', i === clamped));
        galleryCounterEl.textContent = `${clamped + 1} / ${total}`;
      }

      barBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.slideIndex);
          if (slides[idx]) {
            slides[idx].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            setActiveSlideIndicator(idx);
          }
        });
      });

      let scrollTicking = false;
      galleryEl.addEventListener(
        'scroll',
        () => {
          if (scrollTicking) return;
          scrollTicking = true;
          requestAnimationFrame(() => {
            const center = galleryEl.scrollLeft + galleryEl.clientWidth / 2;
            let closestIdx = 0;
            let closestDist = Infinity;
            slides.forEach((slide, i) => {
              const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
              const dist = Math.abs(center - slideCenter);
              if (dist < closestDist) {
                closestDist = dist;
                closestIdx = i;
              }
            });
            setActiveSlideIndicator(closestIdx);
            scrollTicking = false;
          });
        },
        { passive: true }
      );
    }
  }

  // Populate Info Copy with masked text reveal on title
  const titleEl = document.getElementById('productTitle');
  titleEl.classList.remove('is-revealed');
  titleEl.innerHTML = `<span class="text-reveal-line">${product.name}</span>`;
  document.getElementById('productPrice').textContent = window.SIRNA_STORE.formatIDR(product.price);
  document.getElementById('productDescription').textContent = product.description;

  document.getElementById('productDetails').innerHTML = product.details
    .map((line) => `<li>${line}</li>`)
    .join('');

  document.getElementById('productCare').innerHTML = product.care
    .map((line) => `<li>${line}</li>`)
    .join('');

  const creditEl = document.getElementById('productCredit');
  if (creditEl) {
    creditEl.textContent = product.credit || '';
  }

  // Populate Size Options (S/M/L/XL for tops, 30/32/34/36 for bottoms)
  const sizeDropdownOptions = document.getElementById('sizeDropdownOptions');
  sizeDropdownOptions.innerHTML = product.sizes
    .map(
      (sz) =>
        `<button type="button" class="size-option-btn" data-size="${sz}" role="option" aria-selected="false">${sz}</button>`
    )
    .join('');

  // Populate Dynamic Size Chart Modal
  const chart = window.SIRNA_DATA.sizeCharts[product.category] || window.SIRNA_DATA.sizeCharts.top;
  document.getElementById('sizeChartTitle').textContent = `size chart — ${product.name}`;
  document.getElementById('sizeChartHead').innerHTML =
    '<tr>' + chart.columns.map((c) => `<th>${c}</th>`).join('') + '</tr>';
  document.getElementById('sizeChartBody').innerHTML = chart.rows
    .map((row) => '<tr>' + row.map((cell) => `<td>${cell}</td>`).join('') + '</tr>')
    .join('');

  // Interactive Form State — always starts at 1
  let selectedSize = null;
  let quantity = 1;

  const sizeSelectBtn = document.getElementById('sizeSelectBtn');
  const sizeSelectLabel = document.getElementById('sizeSelectLabel');
  const qtyDecreaseBtn = document.getElementById('qtyDecrease');
  const qtyIncreaseBtn = document.getElementById('qtyIncrease');
  const qtyValueEl = document.getElementById('qtyValue');
  const addToCartBtn = document.getElementById('addToCartBtn');
  const purchaseNowBtn = document.getElementById('purchaseNowBtn');
  const formFeedback = document.getElementById('formFeedback');
  const sizeChartBtn = document.getElementById('sizeChartBtn');
  const sizeChartModal = document.getElementById('sizeChartModal');
  const sizeChartClose = document.getElementById('sizeChartClose');

  function updateQtyUI() {
    qtyValueEl.textContent = quantity;
    qtyDecreaseBtn.disabled = quantity <= 1;
  }

  function setDropdownOpen(isOpen) {
    sizeDropdownOptions.classList.toggle('is-open', isOpen);
    sizeSelectBtn.classList.toggle('is-open', isOpen);
    sizeSelectBtn.setAttribute('aria-expanded', String(isOpen));
  }

  sizeSelectBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = sizeDropdownOptions.classList.contains('is-open');
    setDropdownOpen(!isOpen);
  });

  sizeDropdownOptions.addEventListener('click', (e) => {
    const btn = e.target.closest('.size-option-btn');
    if (!btn) return;
    e.stopPropagation();
    selectedSize = btn.dataset.size;

    sizeDropdownOptions.querySelectorAll('.size-option-btn').forEach((b) => {
      const active = b.dataset.size === selectedSize;
      b.classList.toggle('is-selected', active);
      b.setAttribute('aria-selected', String(active));
    });

    // Display just the selected size (e.g. "M"), no "select size:" prefix
    sizeSelectLabel.textContent = selectedSize;
    sizeSelectBtn.classList.add('has-value');
    formFeedback.textContent = '';
    formFeedback.classList.remove('is-error');
    setDropdownOpen(false);
  });

  document.addEventListener('click', (e) => {
    if (!sizeDropdownOptions.contains(e.target) && !sizeSelectBtn.contains(e.target)) {
      setDropdownOpen(false);
    }
  });

  qtyDecreaseBtn.addEventListener('click', () => {
    if (quantity > 1) {
      quantity -= 1;
      updateQtyUI();
    }
  });

  qtyIncreaseBtn.addEventListener('click', () => {
    quantity += 1;
    updateQtyUI();
  });

  addToCartBtn.addEventListener('click', () => {
    if (!selectedSize) {
      formFeedback.textContent = 'please select a size first.';
      formFeedback.classList.add('is-error');
      setDropdownOpen(true);
      return;
    }

    window.SIRNA_STORE.addToCart(product.id, selectedSize, quantity);
    formFeedback.classList.remove('is-error');
    formFeedback.textContent = `added ${quantity}x ${product.name} (${selectedSize}) to cart.`;
    window.SIRNA_UI.showToast(`added ${product.name} (${selectedSize}) to cart`);

    const originalText = addToCartBtn.textContent;
    addToCartBtn.textContent = 'added';
    setTimeout(() => {
      addToCartBtn.textContent = originalText;
    }, 1100);
  });

  purchaseNowBtn.addEventListener('click', () => {
    if (!selectedSize) {
      formFeedback.textContent = 'please select a size before checkout.';
      formFeedback.classList.add('is-error');
      setDropdownOpen(true);
      return;
    }

    window.SIRNA_STORE.setInstantCheckout(product.id, selectedSize, quantity);
    window.location.href = 'checkout.html';
  });

  // Size Chart Modal
  sizeChartBtn.addEventListener('click', () => {
    sizeChartModal.classList.add('is-open');
    if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.stopScroll();
  });

  function closeSizeChart() {
    sizeChartModal.classList.remove('is-open');
    if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.startScroll();
  }

  sizeChartClose.addEventListener('click', closeSizeChart);
  sizeChartModal.addEventListener('click', (e) => {
    if (e.target === sizeChartModal) closeSizeChart();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setDropdownOpen(false);
      closeSizeChart();
    }
  });

  // Keep fixed right product-info column aligned pixel-perfectly beside the gallery on desktop
  const galleryWrapEl = document.querySelector('.product-gallery-wrap');
  const productInfoEl = document.querySelector('.product-info');

  function syncFixedProductInfo() {
    if (!galleryWrapEl || !productInfoEl) return;
    if (window.innerWidth <= 768) {
      productInfoEl.style.left = '';
      productInfoEl.style.width = '';
      return;
    }
    const rect = galleryWrapEl.getBoundingClientRect();
    const gap = window.innerWidth >= 1320
      ? 53
      : window.innerWidth <= 960
        ? 28
        : Math.round(Math.min(53, Math.max(28, window.innerWidth * 0.038)));
    const leftPos = Math.round(rect.right + gap);
    const availableW = Math.max(260, window.innerWidth - leftPos - 24);
    productInfoEl.style.left = `${leftPos}px`;
    productInfoEl.style.width = `${Math.min(400, availableW)}px`;
  }

  syncFixedProductInfo();
  window.addEventListener('resize', syncFixedProductInfo);
  window.addEventListener('load', syncFixedProductInfo);

  updateQtyUI();
  if (window.SIRNA_EFFECTS) window.SIRNA_EFFECTS.observeReveals();
})();
