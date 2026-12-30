/* ============================================================
   The Celia Bistro — Shared UI Helpers (Header, Footer, Toasts,
   Formatters, Modals, Dietary Badges, Lightbox, QR URL Builder)
   ============================================================ */

window.CeliaUI = (function () {
  const Store = window.CeliaStore;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(amount) {
    if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
      return 'Price TBC';
    }
    const cur = (Store.getSettings().currency || '₹');
    return `${cur}${Number(amount).toLocaleString('en-IN')}`;
  }

  function formatDateTime(iso) {
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return iso || '';
    }
  }

  function dietMarkHTML(dietary) {
    if (dietary === 'both') {
      return `<span class="diet-pair" title="Veg & Non-Veg options"><span class="diet-mark"></span><span class="diet-mark non-veg"></span></span>`;
    }
    if (dietary === 'non-veg') {
      return `<span class="diet-mark non-veg" title="Non-Vegetarian"></span>`;
    }
    return `<span class="diet-mark" title="Vegetarian"></span>`;
  }

  function tagsHTML(tags) {
    if (!tags || !tags.length) return '';
    return tags.map(t => {
      const low = String(t).toLowerCase();
      let cls = 'tag';
      if (low.includes('spicy')) cls += ' tag-spicy';
      else if (low.includes('special') || low.includes('popular')) cls += ' tag-special';
      else if (low.includes('tbc')) cls += ' tag-tbc';
      return `<span class="${cls}">${esc(t)}</span>`;
    }).join('');
  }

  function foodImageHTML(item, basePrefix) {
    const prefix = basePrefix || '';
    if (item.image) {
      return `<img src="${esc(prefix + item.image)}" alt="${esc(item.name)}" loading="lazy" />`;
    }
    const label = item.placeholderType || (window.CELIA_DATA.CATEGORIES.find(c => c.id === item.category)?.short) || 'Menu Item';
    return `
      <div class="food-media-placeholder">
        <span class="placeholder-monogram">${esc(label)}</span>
        <span class="placeholder-caption">No photo on menu card</span>
      </div>`;
  }

  function priceDisplayHTML(item) {
    if (item.priceVariants && item.priceVariants.length) {
      const txt = item.priceVariants.map(v => `${formatMoney(v.price)}`).join(' / ');
      const sub = item.priceVariants.map(v => v.label).join(' / ');
      return `<div class="food-price">${txt}<span class="food-price-sub">${esc(sub)}</span></div>`;
    }
    if (item.price === null || item.price === undefined) {
      return `<div class="food-price text-tomato">Price TBC<span class="food-price-sub">Obscured on menu card</span></div>`;
    }
    return `<div class="food-price">${formatMoney(item.price)}${item.addons && item.addons.length ? `<span class="food-price-sub">Add-ons available</span>` : ''}</div>`;
  }

  function buildOrderMenuUrl(tableId) {
    const path = window.location.pathname;
    const baseDir = path.includes('/admin/')
      ? path.replace(/\/admin\/[^/]*$/, '/')
      : path.replace(/\/[^/]*$/, '/');
    const url = `${window.location.origin}${baseDir}menu.html?table=${encodeURIComponent(tableId)}`;
    return window.location.origin && window.location.origin !== 'null'
      ? url
      : `menu.html?table=${encodeURIComponent(tableId)}`;
  }

  // ---- Toast ----
  function toast(message, type) {
    let wrap = document.getElementById('toast-container');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'toast-container';
      wrap.className = 'toast-container';
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = `toast ${type ? 'toast-' + type : ''}`;
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3000);
  }

  // ---- Shared Header ----
  function renderHeader(activePage) {
    const slot = document.getElementById('site-header-slot');
    if (!slot) return;
    const activeTable = Store.getActiveTable();
    const count = Store.getCartCount();
    const links = [
      { id: 'home', label: 'Home', href: 'index.html' },
      { id: 'menu', label: 'Menu', href: 'menu.html' },
      { id: 'reservation', label: 'Reservations', href: 'reservation.html' },
      { id: 'tracking', label: 'Track Order', href: 'order-tracking.html' }
    ];

    slot.innerHTML = `
      <div class="demo-strip">
        Interactive Client Presentation Demo — Direct Ordering, QR Table Service &amp; Owner Dashboard (LocalStorage simulation).
        <a href="admin/login.html">Open Owner Dashboard</a>
      </div>
      <header class="site-header" id="site-header">
        <div class="container header-inner">
          <a href="index.html" class="brand" aria-label="The Celia Bistro Home">
            <span class="brand-mark">C</span>
            <span class="brand-text">
              <span class="brand-name">The Celia Bistro</span>
              <span class="brand-sub">Nanded, Pune</span>
            </span>
          </a>
          <nav class="nav-links" aria-label="Primary Navigation">
            ${links.map(l => `<a href="${l.href}" class="${activePage === l.id ? 'active' : ''}">${l.label}</a>`).join('')}
          </nav>
          <div class="header-actions">
            ${activeTable ? `<a href="menu.html?table=${encodeURIComponent(activeTable)}" class="table-pill" title="Active QR Table">Table ${esc(activeTable)}</a>` : ''}
            <a href="admin/login.html" class="btn btn-outline btn-sm btn-owner-link">Owner Demo</a>
            <a href="cart.html" class="cart-btn" aria-label="Open Cart">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              <span>Cart</span>
              <span class="cart-count" id="header-cart-count">${count}</span>
            </a>
            <button type="button" class="mobile-toggle" id="mobile-nav-open" aria-label="Open menu">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
          </div>
        </div>
      </header>
      <div class="mobile-nav" id="mobile-nav">
        <div class="mobile-nav-panel">
          <div class="mobile-nav-head">
            <span class="brand-name">The Celia Bistro</span>
            <button type="button" class="modal-close" id="mobile-nav-close" aria-label="Close menu">&times;</button>
          </div>
          ${links.map(l => `<a href="${l.href}" class="${activePage === l.id ? 'active' : ''}">${l.label}</a>`).join('')}
          <a href="cart.html">Cart (${count})</a>
          <a href="checkout.html">Checkout</a>
          <div class="divider-line" style="margin:10px 0;"></div>
          <a href="admin/login.html" class="text-tomato">Owner Admin Dashboard</a>
        </div>
      </div>`;

    const mobileNav = document.getElementById('mobile-nav');
    document.getElementById('mobile-nav-open')?.addEventListener('click', () => mobileNav.classList.add('open'));
    document.getElementById('mobile-nav-close')?.addEventListener('click', () => mobileNav.classList.remove('open'));
    mobileNav?.addEventListener('click', (e) => { if (e.target === mobileNav) mobileNav.classList.remove('open'); });

    window.addEventListener('scroll', () => {
      document.getElementById('site-header')?.classList.toggle('scrolled', window.scrollY > 12);
    }, { passive: true });
  }

  function refreshCartBadges() {
    const count = Store.getCartCount();
    const el = document.getElementById('header-cart-count');
    if (el) el.textContent = count;
  }

  // ---- Shared Footer ----
  function renderFooter() {
    const slot = document.getElementById('site-footer-slot');
    if (!slot) return;
    const s = Store.getSettings();
    slot.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div class="brand" style="margin-bottom:14px;">
                <span class="brand-mark" style="background:var(--butter);color:var(--navy);">C</span>
                <span class="brand-text">
                  <span class="brand-name" style="color:var(--cream);">The Celia Bistro</span>
                  <span class="brand-sub" style="color:rgba(249,227,165,0.72);">Destination Center, Nanded</span>
                </span>
              </div>
              <p style="font-size:0.88rem;line-height:1.65;max-width:34ch;color:rgba(255,249,234,0.74);">
                Direct digital ordering, QR table service, and effortless table reservations — owned entirely by The Celia Bistro.
              </p>
            </div>
            <div>
              <div class="footer-title">Explore</div>
              <div class="footer-links">
                <a href="index.html">Home</a>
                <a href="menu.html">Full Food Menu</a>
                <a href="reservation.html">Book a Table</a>
                <a href="order-tracking.html">Track Your Order</a>
              </div>
            </div>
            <div>
              <div class="footer-title">Ordering &amp; Admin</div>
              <div class="footer-links">
                <a href="cart.html">Your Cart</a>
                <a href="checkout.html">Checkout</a>
                <a href="menu.html?table=T01">Demo QR Table T01</a>
                <a href="admin/login.html">Owner Admin Login</a>
              </div>
            </div>
            <div>
              <div class="footer-title">Visit Us</div>
              <div class="footer-links" style="font-size:0.84rem;gap:10px;">
                <span>${esc(s.address)}</span>
                <span>Phone: ${esc(s.phone)}</span>
                <span>Instagram: ${esc(s.instagram)}</span>
                <span>Hours: ${esc(s.hours)}</span>
              </div>
            </div>
          </div>
          <div class="footer-bottom">
            <span>&copy; 2026 The Celia Bistro — Frontend Client Presentation Demo</span>
            <span>Demo data stored locally in your browser (LocalStorage). No real payments processed.</span>
          </div>
        </div>
      </footer>`;
  }

  function renderQRInto(container, text, size) {
    if (!container) return false;
    container.innerHTML = '';
    const sz = size || 160;
    if (typeof window.QRCode === 'function') {
      new window.QRCode(container, {
        text,
        width: sz,
        height: sz,
        colorDark: '#17264D',
        colorLight: '#FFFFFF',
        correctLevel: window.QRCode.CorrectLevel.M
      });
      return true;
    }
    container.innerHTML = `<div style="padding:12px;font-size:0.74rem;color:var(--ink-muted);max-width:${sz}px;text-align:center;">QR library unavailable offline.<br><strong>${esc(text)}</strong></div>`;
    return false;
  }

  function initSharedListeners() {
    window.addEventListener('celia:store-updated', refreshCartBadges);
    window.addEventListener('storage', (e) => {
      if (e.key === Store.KEYS.cart) refreshCartBadges();
    });
  }

  initSharedListeners();

  return {
    esc,
    formatMoney,
    formatDateTime,
    dietMarkHTML,
    tagsHTML,
    foodImageHTML,
    priceDisplayHTML,
    buildOrderMenuUrl,
    toast,
    renderHeader,
    renderFooter,
    refreshCartBadges,
    renderQRInto
  };
})();
