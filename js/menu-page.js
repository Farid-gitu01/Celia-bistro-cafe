/* ============================================================
   The Celia Bistro — Interactive Menu Page Controller
   ============================================================ */

(function () {
  const Store = window.CeliaStore;
  const UI = window.CeliaUI;
  const DATA = window.CELIA_DATA;

  UI.renderHeader('menu');
  UI.renderFooter();

  // QR table detection (?table=T01)
  const detectedTable = Store.detectTableFromUrl();
  function syncTableBanner() {
    const t = Store.getActiveTable();
    const banner = document.getElementById('qr-active-banner');
    if (t) {
      banner.style.display = 'block';
      document.getElementById('qr-banner-table').textContent = t;
    } else {
      banner.style.display = 'none';
    }
  }
  syncTableBanner();
  if (new URLSearchParams(window.location.search).get('table')) {
    UI.toast(`Table ${detectedTable} detected — Dine-in ordering active`, 'success');
  }
  document.getElementById('qr-clear-btn')?.addEventListener('click', () => {
    Store.setActiveTable('');
    syncTableBanner();
    UI.renderHeader('menu');
    UI.toast('Switched to standard online ordering', '');
  });

  // State
  let selectedCat = 'all';
  let selectedDiet = 'all';
  let searchQuery = '';
  let modalState = { item: null, variantIdx: 0, addonSet: new Set() };

  // Hash anchor support (e.g. menu.html#pasta)
  const hashCat = window.location.hash.replace('#', '').trim();
  if (hashCat && DATA.CATEGORIES.some(c => c.id === hashCat)) {
    selectedCat = hashCat;
  }

  function renderCategoryRail() {
    const rail = document.getElementById('category-rail');
    rail.innerHTML = DATA.CATEGORIES.map(c =>
      `<button type="button" class="cat-tab ${selectedCat === c.id ? 'active' : ''}" data-cat="${c.id}">${UI.esc(c.short)}</button>`
    ).join('');
  }

  function getSimpleCartQty(itemId) {
    const item = Store.getCart().find(c => c.itemId === itemId && !c.variant && (!c.addons || c.addons.length === 0));
    return item ? item.qty : 0;
  }

  function matchesFilters(item) {
    if (selectedCat !== 'all' && item.category !== selectedCat) return false;
    if (selectedDiet === 'veg' && item.dietary === 'non-veg') return false;
    if (selectedDiet === 'non-veg' && item.dietary === 'veg') return false;
    if (selectedDiet === 'special') {
      const hasSpecial = (item.tags || []).some(t => /special/i.test(t));
      if (!hasSpecial) return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const hay = `${item.name} ${item.description || ''} ${(item.tags || []).join(' ')} ${item.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function buildCardHTML(item) {
    const isSoldOut = item.available === false;
    const isTBC = (!item.priceVariants || !item.priceVariants.length) && (item.price === null || item.price === undefined);
    const hasOptions = (item.priceVariants && item.priceVariants.length) || (item.addons && item.addons.length);
    const simpleQty = (!hasOptions && !isTBC) ? getSimpleCartQty(item.id) : 0;

    let actionHTML = '';
    if (isSoldOut) {
      actionHTML = `<button type="button" class="btn btn-outline btn-sm" disabled>Unavailable</button>`;
    } else if (isTBC) {
      actionHTML = `<span class="tag tag-tbc" title="Set price in Admin Menu Management">Ask Staff</span>`;
    } else if (hasOptions) {
      actionHTML = `<button type="button" class="btn btn-primary btn-sm btn-customize" data-id="${UI.esc(item.id)}">Add / Options</button>`;
    } else if (simpleQty > 0) {
      actionHTML = `
        <div class="qty-stepper" data-id="${UI.esc(item.id)}">
          <button type="button" class="qty-dec" aria-label="Decrease quantity">&minus;</button>
          <span>${simpleQty}</span>
          <button type="button" class="qty-inc" aria-label="Increase quantity">+</button>
        </div>`;
    } else {
      actionHTML = `<button type="button" class="btn btn-primary btn-sm btn-add" data-id="${UI.esc(item.id)}">Add +</button>`;
    }

    return `
      <article class="food-card ${isSoldOut ? 'sold-out' : ''}">
        <div class="food-media">
          ${UI.foodImageHTML(item)}
          <div class="food-media-badges">
            <div class="food-media-badges-left">
              ${isSoldOut ? `<span class="tag tag-spicy">Out of Stock</span>` : ''}
              ${UI.tagsHTML(item.tags || [])}
            </div>
            ${UI.dietMarkHTML(item.dietary)}
          </div>
        </div>
        <div class="food-body">
          <div class="food-title-row">
            <h3 class="food-name">${UI.esc(item.name)}</h3>
          </div>
          <p class="food-desc ${item.description ? '' : 'food-desc-empty'}">
            ${item.description ? UI.esc(item.description) : 'No description printed on menu card.'}
          </p>
          <div class="food-footer">
            ${UI.priceDisplayHTML(item)}
            ${actionHTML}
          </div>
        </div>
      </article>`;
  }

  function renderMenu() {
    const allItems = Store.getMenu();
    const filtered = allItems.filter(matchesFilters);
    const wrap = document.getElementById('menu-results');

    // Toggle TBC notice only when iced-coffee/obscured items are visible
    const hasTBC = filtered.some(i => i.price === null && (!i.priceVariants || !i.priceVariants.length));
    const notice = document.getElementById('obscured-price-notice');
    if (notice) notice.style.display = hasTBC ? 'flex' : 'none';

    if (!filtered.length) {
      wrap.innerHTML = `
        <div class="empty-state">
          <h3>No dishes match your filter</h3>
          <p>Try clearing your search term or switching back to All categories.</p>
          <button type="button" class="btn btn-outline" id="reset-filters-btn">Reset Filters</button>
        </div>`;
      document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
        selectedCat = 'all'; selectedDiet = 'all'; searchQuery = '';
        document.getElementById('menu-search').value = '';
        document.querySelectorAll('.diet-filters .chip').forEach(c => c.classList.toggle('active', c.dataset.diet === 'all'));
        renderCategoryRail();
        renderMenu();
      });
      return;
    }

    const catsToShow = selectedCat === 'all'
      ? DATA.CATEGORIES.filter(c => c.id !== 'all')
      : DATA.CATEGORIES.filter(c => c.id === selectedCat);

    wrap.innerHTML = catsToShow.map(cat => {
      const items = filtered.filter(i => i.category === cat.id);
      if (!items.length) return '';
      return `
        <section class="menu-section-block" id="cat-${cat.id}">
          <div class="menu-section-title">
            <h2>${UI.esc(cat.label)}</h2>
            <span>${items.length} item${items.length > 1 ? 's' : ''}</span>
          </div>
          <div class="food-grid">${items.map(buildCardHTML).join('')}</div>
        </section>`;
    }).join('');
  }

  function updateFloatingBar() {
    const count = Store.getCartCount();
    const total = Store.getCartSubtotal();
    const bar = document.getElementById('floating-cart-bar');
    if (count > 0) {
      bar.classList.add('visible');
      document.getElementById('float-cart-count').textContent = `${count} item${count > 1 ? 's' : ''}`;
      document.getElementById('float-cart-total').textContent = UI.formatMoney(total);
    } else {
      bar.classList.remove('visible');
    }
  }

  // ---- Customize Modal ----
  const custModal = document.getElementById('customize-modal');
  function calcModalPrice() {
    const item = modalState.item;
    if (!item) return 0;
    let base = item.price || 0;
    if (item.priceVariants && item.priceVariants.length) {
      base = item.priceVariants[modalState.variantIdx].price;
    }
    let addonSum = 0;
    (item.addons || []).forEach((a, idx) => {
      if (modalState.addonSet.has(idx)) addonSum += Number(a.price);
    });
    return base + addonSum;
  }

  function openCustomizeModal(item) {
    modalState = { item, variantIdx: 0, addonSet: new Set() };
    // Pre-select Chicken if user filtered strictly Non-Veg
    if (selectedDiet === 'non-veg' && item.priceVariants) {
      const nvIdx = item.priceVariants.findIndex(v => v.dietary === 'non-veg');
      if (nvIdx >= 0) modalState.variantIdx = nvIdx;
    }
    document.getElementById('cust-title').textContent = item.name;
    const body = document.getElementById('cust-body');

    let html = `<p class="muted" style="font-size:0.88rem;margin-bottom:14px;">${UI.esc(item.description || '')}</p>`;

    if (item.priceVariants && item.priceVariants.length) {
      html += `<strong style="font-size:0.84rem;color:var(--navy);">Choose Option (Required)</strong><div class="option-list">`;
      html += item.priceVariants.map((v, i) => `
        <label class="option-row">
          <span class="option-row-left">
            <input type="radio" name="cust-variant" value="${i}" ${i === modalState.variantIdx ? 'checked' : ''} />
            ${UI.dietMarkHTML(v.dietary)}
            <span>${UI.esc(v.label)}</span>
          </span>
          <strong class="mono">${UI.formatMoney(v.price)}</strong>
        </label>`).join('');
      html += `</div>`;
    }

    if (item.addons && item.addons.length) {
      html += `<div style="margin-top:18px;"><strong style="font-size:0.84rem;color:var(--navy);">Optional Add-ons (from menu card)</strong></div><div class="option-list">`;
      html += item.addons.map((a, i) => `
        <label class="option-row">
          <span class="option-row-left">
            <input type="checkbox" name="cust-addon" value="${i}" />
            <span>${UI.esc(a.name)}</span>
          </span>
          <strong class="mono">+${UI.formatMoney(a.price)}</strong>
        </label>`).join('');
      html += `</div>`;
    }

    body.innerHTML = html;
    const updateBtn = () => {
      document.getElementById('cust-add-btn').textContent = `Add to Cart — ${UI.formatMoney(calcModalPrice())}`;
    };
    updateBtn();

    body.querySelectorAll('input[name="cust-variant"]').forEach(r => {
      r.addEventListener('change', () => { modalState.variantIdx = Number(r.value); updateBtn(); });
    });
    body.querySelectorAll('input[name="cust-addon"]').forEach(c => {
      c.addEventListener('change', () => {
        const idx = Number(c.value);
        if (c.checked) modalState.addonSet.add(idx); else modalState.addonSet.delete(idx);
        updateBtn();
      });
    });

    custModal.classList.add('open');
  }

  document.getElementById('cust-add-btn')?.addEventListener('click', () => {
    const item = modalState.item;
    if (!item) return;
    const variantObj = item.priceVariants && item.priceVariants.length ? item.priceVariants[modalState.variantIdx] : null;
    const addons = (item.addons || []).filter((_, i) => modalState.addonSet.has(i));
    const unitPrice = calcModalPrice();
    Store.addToCart({
      itemId: item.id,
      name: item.name,
      image: item.image,
      dietary: variantObj ? variantObj.dietary : item.dietary,
      variant: variantObj ? variantObj.label : null,
      addons,
      unitPrice,
      qty: 1
    });
    custModal.classList.remove('open');
    UI.toast(`${item.name}${variantObj ? ' (' + variantObj.label + ')' : ''} added`, 'success');
    updateFloatingBar();
  });

  // Delegated clicks on menu results
  document.getElementById('menu-results').addEventListener('click', (e) => {
    const addBtn = e.target.closest('.btn-add');
    if (addBtn) {
      const item = Store.getMenuItem(addBtn.dataset.id);
      if (!item || item.price === null) return;
      Store.addToCart({
        itemId: item.id, name: item.name, image: item.image,
        dietary: item.dietary, variant: null, addons: [], unitPrice: item.price, qty: 1
      });
      UI.toast(`${item.name} added to cart`, 'success');
      renderMenu(); updateFloatingBar();
      return;
    }
    const custBtn = e.target.closest('.btn-customize');
    if (custBtn) {
      const item = Store.getMenuItem(custBtn.dataset.id);
      if (item) openCustomizeModal(item);
      return;
    }
    const stepper = e.target.closest('.qty-stepper');
    if (stepper) {
      const id = stepper.dataset.id;
      const entry = Store.getCart().find(c => c.itemId === id && !c.variant && (!c.addons || !c.addons.length));
      if (!entry) return;
      if (e.target.closest('.qty-inc')) Store.updateCartQty(entry.key, entry.qty + 1);
      if (e.target.closest('.qty-dec')) Store.updateCartQty(entry.key, entry.qty - 1);
      renderMenu(); updateFloatingBar();
    }
  });

  // Category & filter events
  document.getElementById('category-rail').addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-tab');
    if (!btn) return;
    selectedCat = btn.dataset.cat;
    renderCategoryRail();
    renderMenu();
  });

  document.querySelectorAll('.diet-filters .chip').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedDiet = btn.dataset.diet;
      document.querySelectorAll('.diet-filters .chip').forEach(c => c.classList.toggle('active', c === btn));
      renderMenu();
    });
  });

  document.getElementById('menu-search').addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderMenu();
  });

  document.getElementById('menu-open-cards-btn')?.addEventListener('click', () => {
    document.getElementById('menu-source-modal').classList.add('open');
  });

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.closeModal)?.classList.remove('open'));
  });
  document.querySelectorAll('.modal-backdrop').forEach(m => {
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open'); });
  });

  // Sync if admin updates menu in another tab
  window.addEventListener('storage', (e) => {
    if (e.key === Store.KEYS.menu) renderMenu();
    if (e.key === Store.KEYS.cart) { renderMenu(); updateFloatingBar(); }
  });

  renderCategoryRail();
  renderMenu();
  updateFloatingBar();
})();
