/* ============================================================
   The Celia Bistro — Order Tracking Controller
   Syncs with LocalStorage via storage events + 3s poll refresh
   ============================================================ */

(function () {
  const Store = window.CeliaStore;
  const UI = window.CeliaUI;

  UI.renderHeader('tracking');
  UI.renderFooter();

  const STEPS = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Completed'];
  const params = new URLSearchParams(window.location.search);
  let activeOrderId = (params.get('order') || '').trim().toUpperCase();
  const justPlaced = params.get('placed') === '1';

  const input = document.getElementById('track-input');
  const result = document.getElementById('tracking-result');
  const chipsWrap = document.getElementById('recent-order-chips');

  function renderRecentChips() {
    const recent = Store.getOrders().slice(0, 4);
    if (!recent.length) { chipsWrap.innerHTML = ''; return; }
    chipsWrap.innerHTML = `<span class="field-hint">Try recent orders:</span>` + recent.map(o =>
      `<button type="button" class="chip ${o.id === activeOrderId ? 'active' : ''}" data-oid="${UI.esc(o.id)}">${UI.esc(o.id)}${o.tableId ? ' · ' + UI.esc(o.tableId) : ''}</button>`
    ).join('');
    chipsWrap.querySelectorAll('.chip').forEach(b => {
      b.addEventListener('click', () => {
        activeOrderId = b.dataset.oid;
        input.value = activeOrderId;
        renderOrder();
        renderRecentChips();
      });
    });
  }

  function renderOrder() {
    if (!activeOrderId) {
      result.innerHTML = `
        <div class="panel" style="max-width:720px;margin:0 auto;">
          <div class="empty-state">
            <h3>Enter an Order ID above</h3>
            <p>Select one of the recent sample orders or place a new order from the menu to see real-time status tracking synchronized with the Owner Admin Dashboard.</p>
            <a href="menu.html" class="btn btn-primary">Order Now</a>
          </div>
        </div>`;
      return;
    }

    const order = Store.getOrderById(activeOrderId);
    if (!order) {
      result.innerHTML = `
        <div class="panel" style="max-width:720px;margin:0 auto;">
          <div class="empty-state">
            <h3>Order "${UI.esc(activeOrderId)}" not found</h3>
            <p>Please check the ID and try again. Remember this demo uses LocalStorage inside the same browser.</p>
          </div>
        </div>`;
      return;
    }

    const stepIdx = STEPS.indexOf(order.status);
    const isCancelled = order.status === 'Cancelled';

    result.innerHTML = `
      <div class="panel" style="max-width:820px;margin:0 auto;">
        ${justPlaced && activeOrderId === (params.get('order') || '').toUpperCase() ? `
          <div class="alert alert-success" style="margin-bottom:18px;">
            <div><strong>Order Confirmed!</strong> Your demo order <strong>${UI.esc(order.id)}</strong> has been received and saved locally. Open the <a href="admin/login.html" style="text-decoration:underline;font-weight:700;">Owner Dashboard</a> in another tab to advance its status live!</div>
          </div>` : ''}

        <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
          <div>
            <span class="field-hint">Order ID</span>
            <h2 style="font-size:1.75rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              ${UI.esc(order.id)}
              <span class="status-badge status-${UI.esc(order.status)}">${UI.esc(order.status)}</span>
              ${order.isSample ? `<span class="tag tag-sample">Sample Record</span>` : ''}
            </h2>
          </div>
          <div class="text-right">
            <span class="field-hint">Placed</span>
            <div style="font-weight:600;color:var(--navy);">${UI.formatDateTime(order.createdAt)}</div>
          </div>
        </div>

        ${isCancelled ? `
          <div class="alert alert-danger" style="margin:18px 0;">
            <strong>This order was cancelled.</strong> Please contact the bistro counter if you need assistance.
          </div>` : `
          <div class="stepper" aria-label="Order Progress">
            ${STEPS.map((st, idx) => {
              let cls = 'step-node';
              if (idx < stepIdx) cls += ' done';
              else if (idx === stepIdx) cls += ' current';
              return `
                <div class="${cls}">
                  <span class="step-dot">${idx < stepIdx ? '✓' : idx + 1}</span>
                  <span>${st}</span>
                </div>`;
            }).join('')}
          </div>`}

        <div class="form-grid" style="background:#f8f3e5;padding:16px;border-radius:10px;margin-bottom:18px;">
          <div><span class="field-hint">Customer</span><div style="font-weight:700;color:var(--navy);">${UI.esc(order.customerName)} (${UI.esc(order.phone)})</div></div>
          <div><span class="field-hint">Order Type</span><div style="font-weight:700;color:var(--navy);">${UI.esc(order.orderType)}${order.tableId ? ` &mdash; Table ${UI.esc(order.tableId)}` : ''}</div></div>
          <div><span class="field-hint">Payment (Simulated)</span><div style="font-weight:600;">${UI.esc(order.paymentMethod)}</div></div>
          ${order.deliveryAddress ? `<div><span class="field-hint">Delivery Address</span><div>${UI.esc(order.deliveryAddress)}</div></div>` : ''}
          ${order.specialInstructions ? `<div style="grid-column:1/-1;"><span class="field-hint">Instructions</span><div>${UI.esc(order.specialInstructions)}</div></div>` : ''}
        </div>

        <h3 style="font-size:1.15rem;margin-bottom:10px;">Ordered Items</h3>
        <div style="display:grid;gap:8px;margin-bottom:16px;">
          ${order.items.map(it => `
            <div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--border);font-size:0.9rem;">
              <span>
                <strong>${it.qty}&times;</strong> ${UI.esc(it.name)}
                ${it.variant ? `<span class="muted">(${UI.esc(it.variant)})</span>` : ''}
                ${it.addons && it.addons.length ? `<span class="muted"> + ${it.addons.map(a => UI.esc(a.name)).join(', ')}</span>` : ''}
              </span>
              <span class="mono" style="font-weight:600;">${UI.formatMoney(it.unitPrice * it.qty)}</span>
            </div>`).join('')}
        </div>

        <div class="summary-row"><span>Subtotal</span><strong class="mono">${UI.formatMoney(order.subtotal)}</strong></div>
        ${order.deliveryFee ? `<div class="summary-row"><span>Delivery Fee (Demo)</span><strong class="mono">${UI.formatMoney(order.deliveryFee)}</strong></div>` : ''}
        <div class="summary-row total"><span>Total Amount</span><span class="mono">${UI.formatMoney(order.total)}</span></div>

        <p class="field-hint" style="margin-top:14px;">
          Auto-syncs every 3 seconds and instantly across tabs in the same browser.
          <a href="admin/dashboard.html" style="color:var(--tomato);font-weight:700;text-decoration:underline;">Update status in Admin Dashboard</a>
        </p>
      </div>`;
  }

  document.getElementById('track-form').addEventListener('submit', (e) => {
    e.preventDefault();
    activeOrderId = input.value.trim().toUpperCase();
    renderOrder();
    renderRecentChips();
  });

  if (activeOrderId) input.value = activeOrderId;
  renderRecentChips();
  renderOrder();

  // Live refresh via storage events and periodic polling
  window.addEventListener('storage', (e) => {
    if (e.key === Store.KEYS.orders) {
      renderOrder();
      renderRecentChips();
    }
  });
  setInterval(() => {
    if (activeOrderId) renderOrder();
  }, 3000);
})();
