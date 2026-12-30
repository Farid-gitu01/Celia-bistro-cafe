/* ============================================================
   The Celia Bistro — Cart Page Controller
   ============================================================ */

(function () {
  const Store = window.CeliaStore;
  const UI = window.CeliaUI;

  UI.renderHeader('cart');
  UI.renderFooter();

  const root = document.getElementById('cart-page-root');

  function render() {
    const cart = Store.getCart();
    const activeTable = Store.getActiveTable();
    const settings = Store.getSettings();

    if (!cart.length) {
      root.innerHTML = `
        <div class="panel" style="margin:40px 0;">
          <div class="empty-state">
            <h3>Your cart is currently empty</h3>
            <p>Explore our authentic pizzas, burgers, pastas, global mains, and craft coffees to start your direct order.</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
              <a href="menu.html" class="btn btn-primary">Browse Menu</a>
              <a href="menu.html?table=T01" class="btn btn-outline">Try QR Table T01</a>
            </div>
          </div>
        </div>`;
      return;
    }

    const subtotal = Store.getCartSubtotal();
    const estSavings = Math.round(subtotal * ((settings.commissionSavingsRate || 28) / 100));

    root.innerHTML = `
      <div class="two-col-layout">
        <div class="panel">
          <div class="panel-head">
            <h2 style="font-size:1.5rem;">Order Items (${Store.getCartCount()})</h2>
            <button type="button" class="btn btn-danger btn-sm" id="clear-cart-btn">Clear Cart</button>
          </div>
          ${activeTable ? `
            <div class="alert alert-success" style="margin-bottom:14px;">
              <strong>QR Table ${UI.esc(activeTable)} attached:</strong>&nbsp;Your order defaults to Dine-in for Table ${UI.esc(activeTable)}.
            </div>` : ''}
          <div>
            ${cart.map(item => `
              <div class="cart-row" data-key="${UI.esc(item.key)}">
                <div class="cart-thumb">
                  ${item.image ? `<img src="${UI.esc(item.image)}" alt="${UI.esc(item.name)}" />` : UI.esc(item.name.slice(0, 12))}
                </div>
                <div>
                  <div class="cart-item-title">
                    ${UI.dietMarkHTML(item.dietary)}
                    <span>${UI.esc(item.name)}</span>
                  </div>
                  <div class="cart-item-meta">
                    ${item.variant ? `Option: <strong>${UI.esc(item.variant)}</strong>` : ''}
                    ${item.addons && item.addons.length ? `${item.variant ? ' &bull; ' : ''}Add-ons: ${item.addons.map(a => UI.esc(a.name)).join(', ')}` : ''}
                    <div>${UI.formatMoney(item.unitPrice)} each</div>
                  </div>
                </div>
                <div class="cart-row-right">
                  <strong class="mono">${UI.formatMoney(item.unitPrice * item.qty)}</strong>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <div class="qty-stepper">
                      <button type="button" class="cart-dec" aria-label="Decrease">&minus;</button>
                      <span>${item.qty}</span>
                      <button type="button" class="cart-inc" aria-label="Increase">+</button>
                    </div>
                    <button type="button" class="btn btn-danger btn-sm cart-remove" aria-label="Remove item">Remove</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
          <div style="margin-top:18px;">
            <a href="menu.html" class="btn btn-outline btn-sm">&larr; Add more items</a>
          </div>
        </div>

        <aside class="panel">
          <div class="panel-head">
            <h2 style="font-size:1.45rem;">Order Summary</h2>
          </div>
          <div class="summary-row"><span>Items Subtotal</span><strong class="mono">${UI.formatMoney(subtotal)}</strong></div>
          <div class="summary-row"><span>Delivery Fee</span><span>Calculated at checkout</span></div>
          <div class="summary-row"><span>Taxes</span><span>Menu prices shown</span></div>
          <div class="summary-row total"><span>Estimated Total</span><span class="mono">${UI.formatMoney(subtotal)}</span></div>

          <div class="savings-box">
            <strong>Why Direct Ordering Matters (Demo):</strong><br />
            At ~${settings.commissionSavingsRate || 28}% typical third-party commission, The Celia Bistro retains an estimated <strong>${UI.formatMoney(estSavings)}</strong> more on this single order.
          </div>

          <a href="checkout.html" class="btn btn-primary btn-lg" style="width:100%;margin-top:18px;">Proceed to Checkout &rarr;</a>
          <p class="field-hint text-center" style="margin-top:10px;">
            Demo checkout only. Cash on Delivery or Pay at Counter (no online payment processed).
          </p>
        </aside>
      </div>`;

    document.getElementById('clear-cart-btn')?.addEventListener('click', () => {
      Store.clearCart();
      UI.toast('Cart cleared', '');
      render();
    });

    root.querySelectorAll('.cart-row').forEach(row => {
      const key = row.dataset.key;
      const item = Store.getCart().find(c => c.key === key);
      if (!item) return;
      row.querySelector('.cart-inc')?.addEventListener('click', () => { Store.updateCartQty(key, item.qty + 1); render(); });
      row.querySelector('.cart-dec')?.addEventListener('click', () => { Store.updateCartQty(key, item.qty - 1); render(); });
      row.querySelector('.cart-remove')?.addEventListener('click', () => {
        Store.removeFromCart(key);
        UI.toast(`${item.name} removed`, '');
        render();
      });
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === Store.KEYS.cart) render();
  });

  render();
})();
