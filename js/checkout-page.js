/* ============================================================
   The Celia Bistro — Checkout Page Controller
   ============================================================ */

(function () {
  const Store = window.CeliaStore;
  const UI = window.CeliaUI;

  UI.renderHeader('checkout');
  UI.renderFooter();

  const root = document.getElementById('checkout-root');
  const cart = Store.getCart();

  if (!cart.length) {
    root.innerHTML = `
      <div class="panel" style="margin:40px 0;">
        <div class="empty-state">
          <h3>No items to check out</h3>
          <p>Add dishes from the menu before placing a demo order.</p>
          <a href="menu.html" class="btn btn-primary">Explore Menu</a>
        </div>
      </div>`;
    return;
  }

  const settings = Store.getSettings();
  const tables = Store.getTables();
  const activeTable = Store.getActiveTable();
  let orderType = activeTable ? 'Dine-in' : 'Takeaway';
  let paymentMethod = orderType === 'Home Delivery (demo)' ? 'Cash on Delivery' : 'Pay at Counter';

  function getDeliveryFee() {
    return orderType === 'Home Delivery (demo)' ? Number(settings.deliveryFeeDemo || 40) : 0;
  }

  function render() {
    const subtotal = Store.getCartSubtotal();
    const deliveryFee = getDeliveryFee();
    const total = subtotal + deliveryFee;

    root.innerHTML = `
      <form id="checkout-form" class="two-col-layout">
        <div class="panel">
          <div class="panel-head">
            <h2 style="font-size:1.5rem;">Order Details</h2>
            ${activeTable ? `<span class="table-pill">QR Table ${UI.esc(activeTable)}</span>` : ''}
          </div>

          <div class="alert alert-warn" style="margin-bottom:20px;">
            <strong>Demo Payment Notice:</strong> No real payment is processed or charged. Orders are saved locally in your browser's LocalStorage and immediately appear in the Owner Admin Dashboard.
          </div>

          <div class="form-field full" style="margin-bottom:18px;">
            <label>Order Type</label>
            <div class="order-type-grid">
              ${['Dine-in', 'Takeaway', 'Home Delivery (demo)'].map(t => `
                <label class="radio-card ${orderType === t ? 'selected' : ''}" data-type="${t}">
                  <input type="radio" name="orderType" value="${t}" ${orderType === t ? 'checked' : ''} />
                  <strong>${t}</strong>
                  <span>${t === 'Dine-in' ? 'Order from your table' : t === 'Takeaway' ? 'Pick up at G-14' : 'Simulated doorstep delivery'}</span>
                </label>
              `).join('')}
            </div>
          </div>

          <div class="form-grid">
            <div class="form-field">
              <label for="co-name">Customer Full Name *</label>
              <input id="co-name" name="customerName" type="text" class="input" required placeholder="e.g. Riya Kulkarni" />
            </div>
            <div class="form-field">
              <label for="co-phone">Mobile Number *</label>
              <input id="co-phone" name="phone" type="tel" class="input" required placeholder="e.g. 98220 12345" pattern="[0-9+\\s-]{8,15}" />
            </div>

            <div class="form-field full" id="table-field-wrap" style="display:${orderType === 'Dine-in' ? 'flex' : 'none'};">
              <label for="co-table">Table Number *</label>
              <select id="co-table" name="tableId" class="select">
                ${tables.map(tbl => `<option value="${UI.esc(tbl.id)}" ${(activeTable || 'T01') === tbl.id ? 'selected' : ''}>${UI.esc(tbl.id)} — ${UI.esc(tbl.label)} (${tbl.capacity} seats)</option>`).join('')}
              </select>
              ${activeTable ? `<span class="field-hint">Pre-selected from your scanned QR code (${UI.esc(activeTable)}).</span>` : ''}
            </div>

            <div class="form-field full" id="address-field-wrap" style="display:${orderType === 'Home Delivery (demo)' ? 'flex' : 'none'};">
              <label for="co-address">Delivery Address (Demo) *</label>
              <textarea id="co-address" name="deliveryAddress" class="textarea" placeholder="Flat / Building, Landmark near Nanded, Pune..."></textarea>
            </div>

            <div class="form-field full">
              <label>Payment Option (Simulated)</label>
              <div class="order-type-grid" style="grid-template-columns:repeat(2,1fr);">
                ${['Pay at Counter', 'Cash on Delivery'].map(p => `
                  <label class="radio-card ${paymentMethod === p ? 'selected' : ''}" data-pay="${p}">
                    <input type="radio" name="paymentMethod" value="${p}" ${paymentMethod === p ? 'checked' : ''} />
                    <strong>${p}</strong>
                    <span>Simulated offline settlement</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <div class="form-field full">
              <label for="co-notes">Special Instructions (Optional)</label>
              <textarea id="co-notes" name="specialInstructions" class="textarea" placeholder="e.g. Less spicy, extra basil, cutlery needed..."></textarea>
            </div>
          </div>
          <div id="co-error" class="alert alert-danger" style="display:none;margin-top:16px;"></div>
        </div>

        <aside class="panel">
          <div class="panel-head">
            <h2 style="font-size:1.45rem;">Order Summary</h2>
          </div>
          <div style="display:grid;gap:10px;margin-bottom:14px;">
            ${cart.map(item => `
              <div style="display:flex;justify-content:space-between;gap:10px;font-size:0.86rem;">
                <span>
                  <strong>${item.qty}&times;</strong> ${UI.esc(item.name)}
                  ${item.variant ? `<span class="muted">(${UI.esc(item.variant)})</span>` : ''}
                  ${item.addons && item.addons.length ? `<br /><span class="muted" style="font-size:0.74rem;">+ ${item.addons.map(a => UI.esc(a.name)).join(', ')}</span>` : ''}
                </span>
                <span class="mono" style="font-weight:600;">${UI.formatMoney(item.unitPrice * item.qty)}</span>
              </div>
            `).join('')}
          </div>
          <div class="divider-line"></div>
          <div class="summary-row" style="margin-top:8px;"><span>Subtotal</span><strong class="mono">${UI.formatMoney(subtotal)}</strong></div>
          <div class="summary-row"><span>Delivery Fee (Demo)</span><strong class="mono">${deliveryFee ? UI.formatMoney(deliveryFee) : 'Free'}</strong></div>
          <div class="summary-row total"><span>Total Payable</span><span class="mono">${UI.formatMoney(total)}</span></div>

          <button type="submit" class="btn btn-accent btn-lg" style="width:100%;margin-top:18px;">Place Demo Order</button>
          <a href="cart.html" class="btn btn-outline btn-sm" style="width:100%;margin-top:10px;">&larr; Edit Cart</a>
        </aside>
      </form>`;

    // Preserve inputs across type switches
    const form = document.getElementById('checkout-form');

    form.querySelectorAll('.radio-card[data-type]').forEach(card => {
      card.addEventListener('click', () => {
        const snap = {
          name: document.getElementById('co-name').value,
          phone: document.getElementById('co-phone').value,
          addr: document.getElementById('co-address')?.value || '',
          notes: document.getElementById('co-notes').value
        };
        orderType = card.dataset.type;
        if (orderType === 'Home Delivery (demo)') paymentMethod = 'Cash on Delivery';
        else paymentMethod = 'Pay at Counter';
        render();
        document.getElementById('co-name').value = snap.name;
        document.getElementById('co-phone').value = snap.phone;
        if (document.getElementById('co-address')) document.getElementById('co-address').value = snap.addr;
        document.getElementById('co-notes').value = snap.notes;
      });
    });

    form.querySelectorAll('.radio-card[data-pay]').forEach(card => {
      card.addEventListener('click', () => {
        paymentMethod = card.dataset.pay;
        form.querySelectorAll('.radio-card[data-pay]').forEach(c => c.classList.toggle('selected', c.dataset.pay === paymentMethod));
        card.querySelector('input').checked = true;
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const errBox = document.getElementById('co-error');
      errBox.style.display = 'none';

      const customerName = document.getElementById('co-name').value.trim();
      const phone = document.getElementById('co-phone').value.trim();
      const tableId = orderType === 'Dine-in' ? document.getElementById('co-table').value : '';
      const deliveryAddress = orderType === 'Home Delivery (demo)' ? document.getElementById('co-address').value.trim() : '';
      const specialInstructions = document.getElementById('co-notes').value.trim();

      if (!customerName || !phone) {
        errBox.textContent = 'Please enter both your name and mobile number.';
        errBox.style.display = 'flex';
        return;
      }
      if (orderType === 'Home Delivery (demo)' && !deliveryAddress) {
        errBox.textContent = 'Please provide a demo delivery address for Home Delivery.';
        errBox.style.display = 'flex';
        return;
      }

      const currentSubtotal = Store.getCartSubtotal();
      const fee = getDeliveryFee();
      const order = Store.createOrder({
        customerName,
        phone,
        orderType,
        tableId,
        deliveryAddress,
        paymentMethod,
        specialInstructions,
        items: Store.getCart().map(c => ({
          itemId: c.itemId, name: c.name, variant: c.variant,
          addons: c.addons, unitPrice: c.unitPrice, qty: c.qty
        })),
        subtotal: currentSubtotal,
        tax: 0,
        deliveryFee: fee,
        total: currentSubtotal + fee
      });

      Store.clearCart();
      // Redirect straight to order tracking with the new Order ID
      window.location.href = `order-tracking.html?order=${encodeURIComponent(order.id)}&placed=1`;
    });
  }

  render();
})();
