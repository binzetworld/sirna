/* =========================================================
   SIRNA. — Homepage Catalog Renderer
   Smooth staggered fade-in-up + clean hover zoom & darker bg
   ========================================================= */

(() => {
  window.SIRNA_UI.mountShell({ navbar: true, chat: true });

  const grid = document.getElementById('catalogGrid');
  if (grid && window.SIRNA_DATA) {
    grid.innerHTML = window.SIRNA_DATA.products
      .map(
        (product, idx) => `
        <a href="product.html?id=${encodeURIComponent(product.id)}" class="catalog-card" data-reveal style="--stagger: ${idx % 4};">
          <div class="catalog-card-media">
            <img src="${product.thumbnail}" alt="${product.name}" loading="lazy" />
          </div>
          <h2 class="catalog-card-name">${product.name}</h2>
          <p class="catalog-card-price">${window.SIRNA_STORE.formatIDR(product.price)}</p>
        </a>
      `
      )
      .join('');
  }

  const scrollBtn = document.getElementById('scrollToShopBtn');
  if (scrollBtn) {
    scrollBtn.addEventListener('click', () => {
      const target = document.getElementById('shop');
      if (window.SIRNA_EFFECTS) {
        window.SIRNA_EFFECTS.scrollToElement(target);
      } else if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  if (window.SIRNA_EFFECTS) {
    window.SIRNA_EFFECTS.observeReveals();
  }
})();
