/* ============================================================
   The Celia Bistro — Owner Admin Dashboard Controller
   All 9 Modules: Overview, Orders, Menu CRUD, Tables, QR Codes,
   Reservations, Customers, Analytics (Chart.js), Settings
   ============================================================ */

(function () {
  const Store = window.CeliaStore;
  const UI = window.CeliaUI;
  const DATA = window.CELIA_DATA;

  // Demo Auth Guard
  const session = Store.getAdminSession();
  if (!session) {
    window.location.href = 'login.html';
    return;
  }
  document.getElementById('admin-user-email').textContent = session.email;

  const ORDER_STATUSES = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
  const SECTION_TITLES = {
    overview: 'Overview',
    orders: 'Order Management',
    menu: 'Menu Management',
    tables: 'Table Management',
    qr: 'QR Code Management',
    reservations: 'Reservation Management',
    customers: 'Customer Records',
    analytics: 'Sales Analytics (Demo)',
    settings: 'Settings & Demo Reset'
  };

  let activeSection = 'overview';
  let charts = {};

  function destroyChart(id) {
    if (charts[id]) { charts[id].destroy(); delete charts[id]; }
  }

  // ---- Navigation ----
  const sidebar = document.getElementById('admin-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  function closeMobileSidebar() {
    sidebar.classList.remove('open');
    backdrop.classList.remove('open');
  }
  document.getElementById('sidebar-open-btn')?.addEventListener('click', () => {
    sidebar.classList.add('open');
    backdrop.classList.add('open');
  });
  backdrop?.addEventListener('click', closeMobileSidebar);

  function goToSection(sec) {
    activeSection = sec;
    document.getElementById('topbar-title').textContent = SECTION_TITLES[sec] || sec;
    document.querySelectorAll('#admin-nav button').forEach(b => b.classList.toggle('active', b.dataset.section === sec));
    document.querySelectorAll('.admin-section').forEach(s => s.classList.toggle('active', s.id === 'sec-' + sec));
    closeMobileSidebar();
    renderSection(sec);
  }

  document.getElementById('admin-nav').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-section]');
    if (btn) goToSection(btn.dataset.section);
  });
  document.addEventListener('click', (e) => {
    const goto = e.target.closest('[data-goto]');
    if (goto) goToSection(goto.dataset.goto);
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    Store.logoutAdmin();
    window.location.href = 'login.html';
  });

  document.getElementById('quick-new-item-btn').addEventListener('click', () => {
    goToSection('menu');
    openMenuItemModal(null);
  });

  function updateNavBadges() {
    const pendOrders = Store.getOrders().filter(o => o.status === 'Pending').length;
    const pendRsv = Store.getReservations().filter(r => r.status === 'Pending').length;
    const oEl = document.getElementById('nav-pending-count');
    const rEl = document.getElementById('nav-rsv-count');
    oEl.style.display = pendOrders ? 'inline-block' : 'none';
    oEl.textContent = pendOrders;
    rEl.style.display = pendRsv ? 'inline-block' : 'none';
    rEl.textContent = pendRsv;
  }

  // ---- Aggregation Helpers ----
  function computeStats() {
    const orders = Store.getOrders();
    const validOrders = orders.filter(o => o.status !== 'Cancelled');
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayOrders = orders.filter(o => String(o.createdAt).slice(0, 10) === todayStr);
    const revenue = validOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const pending = orders.filter(o => o.status === 'Pending').length;
    const reservations = Store.getReservations();
    const savingsRate = (Store.getSettings().commissionSavingsRate || 28) / 100;

    // Popular items
    const itemCount = {};
    validOrders.forEach(o => {
      o.items.forEach(it => {
        itemCount[it.name] = (itemCount[it.name] || 0) + (it.qty || 1);
      });
    });
    const popular = Object.entries(itemCount).sort((a, b) => b[1] - a[1]);

    // Daily sales (last 6 days)
    const dailyMap = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyMap[key] = { label: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }), total: 0, count: 0 };
    }
    validOrders.forEach(o => {
      const key = String(o.createdAt).slice(0, 10);
      if (dailyMap[key]) {
        dailyMap[key].total += Number(o.total || 0);
        dailyMap[key].count += 1;
      }
    });

    // Category-wise quantities
    const menuMap = {};
    Store.getMenu().forEach(m => { menuMap[m.id] = m.category; });
    const catCount = {};
    validOrders.forEach(o => {
      o.items.forEach(it => {
        const cid = menuMap[it.itemId] || 'other';
        const label = DATA.CATEGORIES.find(c => c.id === cid)?.short || 'Other';
        catCount[label] = (catCount[label] || 0) + (it.qty || 1);
      });
    });

    return {
      totalOrders: orders.length,
      todayOrders: todayOrders.length,
      revenue,
      avgOrder: validOrders.length ? Math.round(revenue / validOrders.length) : 0,
      estCommissionSaved: Math.round(revenue * savingsRate),
      pending,
      totalReservations: reservations.length,
      popular,
      daily: Object.values(dailyMap),
      catCount
    };
  }

  // ---- 1. OVERVIEW ----
  function renderOverview() {
    const st = computeStats();
    document.getElementById('overview-kpis').innerHTML = `
      <div class="kpi-card"><span class="kpi-label">Total Demo Orders</span><div class="kpi-value">${st.totalOrders}</div><span class="kpi-sub">${st.todayOrders} placed today</span></div>
      <div class="kpi-card"><span class="kpi-label">Demo Revenue</span><div class="kpi-value">${UI.formatMoney(st.revenue)}</div><span class="kpi-sub">Excludes cancelled orders</span></div>
      <div class="kpi-card"><span class="kpi-label">Pending Orders</span><div class="kpi-value text-tomato">${st.pending}</div><span class="kpi-sub">Awaiting kitchen confirmation</span></div>
      <div class="kpi-card"><span class="kpi-label">Total Reservations</span><div class="kpi-value">${st.totalReservations}</div><span class="kpi-sub">Est. direct commission saved: ${UI.formatMoney(st.estCommissionSaved)}</span></div>`;

    const popWrap = document.getElementById('overview-popular-list');
    popWrap.innerHTML = st.popular.slice(0, 5).map(([name, qty], i) => `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:8px;background:#f8f3e5;font-size:0.88rem;">
        <span><strong class="text-tomato">#${i + 1}</strong> &nbsp;<strong>${UI.esc(name)}</strong></span>
        <span class="tag">${qty} ordered</span>
      </div>`).join('') || `<p class="muted">No orders yet.</p>`;

    const recent = Store.getOrders().slice(0, 5);
    document.getElementById('overview-recent-orders').innerHTML = buildOrdersTableHTML(recent);

    destroyChart('overview-sales');
    if (window.Chart) {
      const ctx = document.getElementById('chart-overview-sales');
      charts['overview-sales'] = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: st.daily.map(d => d.label),
          datasets: [{
            label: 'Demo Sales (₹)',
            data: st.daily.map(d => d.total),
            backgroundColor: '#17264D',
            borderRadius: 6
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true } }
        }
      });
    }
  }

  // ---- 2. ORDERS ----
  function buildOrdersTableHTML(orders) {
    if (!orders.length) return `<div class="empty-state"><h3>No matching orders</h3></div>`;
    return `
      <table class="data-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Type / Table</th>
            <th>Items</th>
            <th>Total</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${orders.map(o => `
            <tr>
              <td>
                <strong>${UI.esc(o.id)}</strong>
                ${o.isSample ? `<br><span class="tag tag-sample" style="font-size:0.62rem;">Sample</span>` : ''}
                <div class="field-hint">${UI.formatDateTime(o.createdAt)}</div>
              </td>
              <td><strong>${UI.esc(o.customerName)}</strong><div class="field-hint">${UI.esc(o.phone)}</div></td>
              <td>
                <strong>${UI.esc(o.orderType)}</strong>
                ${o.tableId ? `<br><span class="table-pill" style="padding:2px 8px;font-size:0.7rem;margin-top:3px;">Table ${UI.esc(o.tableId)}</span>` : ''}
              </td>
              <td>${o.items.reduce((s, i) => s + (i.qty || 1), 0)} item(s)</td>
              <td class="mono"><strong>${UI.formatMoney(o.total)}</strong></td>
              <td><span class="status-badge status-${UI.esc(o.status)}">${UI.esc(o.status)}</span></td>
              <td>
                <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                  <button type="button" class="btn btn-outline btn-sm btn-view-order" data-id="${UI.esc(o.id)}">Details</button>
                  <select class="select order-status-select" data-id="${UI.esc(o.id)}" style="width:128px;padding:6px 8px;font-size:0.78rem;">
                    ${ORDER_STATUSES.map(st => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                  </select>
                </div>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>`;
  }

  function renderOrders() {
    const q = (document.getElementById('order-search').value || '').trim().toLowerCase();
    const statusFilter = document.getElementById('order-status-filter').value;
    let list = Store.getOrders();
    if (statusFilter !== 'all') list = list.filter(o => o.status === statusFilter);
    if (q) {
      list = list.filter(o =>
        `${o.id} ${o.customerName} ${o.phone} ${o.tableId} ${o.orderType}`.toLowerCase().includes(q)
      );
    }
    document.getElementById('orders-count-label').textContent = `Showing ${list.length} order${list.length !== 1 ? 's' : ''}`;
    document.getElementById('orders-table-wrap').innerHTML = buildOrdersTableHTML(list);
  }

  function openOrderDetail(orderId) {
    const o = Store.getOrderById(orderId);
    if (!o) return;
    document.getElementById('od-title').textContent = `Order ${o.id}`;
    document.getElementById('od-body').innerHTML = `
      <div style="display:grid;gap:10px;font-size:0.9rem;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="status-badge status-${UI.esc(o.status)}">${UI.esc(o.status)}</span>
          <span class="field-hint">${UI.formatDateTime(o.createdAt)}</span>
        </div>
        <div><strong>Customer:</strong> ${UI.esc(o.customerName)} (${UI.esc(o.phone)})</div>
        <div><strong>Order Type:</strong> ${UI.esc(o.orderType)}${o.tableId ? ` — <strong>Table ${UI.esc(o.tableId)}</strong>` : ''}</div>
        <div><strong>Payment (Simulated):</strong> ${UI.esc(o.paymentMethod)}</div>
        ${o.deliveryAddress ? `<div><strong>Delivery Address:</strong> ${UI.esc(o.deliveryAddress)}</div>` : ''}
        ${o.specialInstructions ? `<div><strong>Instructions:</strong> ${UI.esc(o.specialInstructions)}</div>` : ''}
        <div class="divider-line" style="margin:6px 0;"></div>
        ${o.items.map(it => `
          <div style="display:flex;justify-content:space-between;">
            <span><strong>${it.qty}&times;</strong> ${UI.esc(it.name)} ${it.variant ? `(${UI.esc(it.variant)})` : ''}${it.addons && it.addons.length ? ` + ${it.addons.map(a => UI.esc(a.name)).join(', ')}` : ''}</span>
            <span class="mono">${UI.formatMoney(it.unitPrice * it.qty)}</span>
          </div>`).join('')}
        <div class="divider-line" style="margin:6px 0;"></div>
        <div style="display:flex;justify-content:space-between;font-weight:800;font-size:1.05rem;color:var(--navy);">
          <span>Total</span><span class="mono">${UI.formatMoney(o.total)}</span>
        </div>
      </div>`;

    const foot = document.getElementById('od-foot');
    const quickBtns = [
      { st: 'Accepted', label: 'Accept', cls: 'btn-primary' },
      { st: 'Preparing', label: 'Mark Preparing', cls: 'btn-butter' },
      { st: 'Ready', label: 'Mark Ready', cls: 'btn-sage' },
      { st: 'Completed', label: 'Complete', cls: 'btn-primary' },
      { st: 'Cancelled', label: 'Cancel', cls: 'btn-danger' }
    ];
    foot.innerHTML = quickBtns.map(b =>
      `<button type="button" class="btn ${b.cls} btn-sm od-set-status" data-status="${b.st}" ${o.status === b.st ? 'disabled' : ''}>${b.label}</button>`
    ).join('') + `<a href="../order-tracking.html?order=${encodeURIComponent(o.id)}" class="btn btn-outline btn-sm">Track Link</a>`;

    foot.querySelectorAll('.od-set-status').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.updateOrderStatus(o.id, btn.dataset.status);
        UI.toast(`${o.id} marked as ${btn.dataset.status}`, 'success');
        document.getElementById('order-detail-modal').classList.remove('open');
        refreshAllVisible();
      });
    });

    document.getElementById('order-detail-modal').classList.add('open');
  }

  document.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('.btn-view-order');
    if (viewBtn) openOrderDetail(viewBtn.dataset.id);
  });
  document.addEventListener('change', (e) => {
    if (e.target.classList.contains('order-status-select')) {
      Store.updateOrderStatus(e.target.dataset.id, e.target.value);
      UI.toast(`Order ${e.target.dataset.id} → ${e.target.value}`, 'success');
      refreshAllVisible();
    }
  });
  document.getElementById('order-search').addEventListener('input', renderOrders);
  document.getElementById('order-status-filter').addEventListener('change', renderOrders);

  // ---- 3. MENU CRUD ----
  function populateMenuSelects() {
    const catFilter = document.getElementById('admin-menu-cat');
    catFilter.innerHTML = DATA.CATEGORIES.map(c => `<option value="${c.id}">${UI.esc(c.label)}</option>`).join('');
    document.getElementById('mi-cat').innerHTML = DATA.CATEGORIES.filter(c => c.id !== 'all').map(c => `<option value="${c.id}">${UI.esc(c.label)}</option>`).join('');
    document.getElementById('mi-image').innerHTML = DATA.MENU_IMAGES.map(img => `<option value="${img.path}">${UI.esc(img.label)}</option>`).join('');
  }

  function renderMenuAdmin() {
    const q = (document.getElementById('admin-menu-search').value || '').trim().toLowerCase();
    const cat = document.getElementById('admin-menu-cat').value || 'all';
    const all = Store.getMenu();
    const tbcItems = all.filter(i => i.price === null && (!i.priceVariants || !i.priceVariants.length));
    const tbcAlert = document.getElementById('admin-tbc-alert');
    if (tbcItems.length) {
      tbcAlert.style.display = 'flex';
      tbcAlert.innerHTML = `<strong>${tbcItems.length} item(s) need price confirmation:</strong>&nbsp;${tbcItems.map(i => UI.esc(i.name)).join(', ')} — click <strong>Edit</strong> to enter the confirmed menu price.`;
    } else {
      tbcAlert.style.display = 'none';
    }

    let list = all;
    if (cat !== 'all') list = list.filter(m => m.category === cat);
    if (q) list = list.filter(m => `${m.name} ${m.description || ''} ${m.category}`.toLowerCase().includes(q));

    document.getElementById('admin-menu-table-wrap').innerHTML = `
      <table class="data-table">
        <thead>
          <tr><th>Dish</th><th>Category</th><th>Dietary</th><th>Price</th><th>Availability</th><th>Actions</th></tr>
        </thead>
        <tbody>
          ${list.map(m => {
            const catLabel = DATA.CATEGORIES.find(c => c.id === m.category)?.short || m.category;
            return `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px;">
                    <div style="width:42px;height:42px;border-radius:6px;overflow:hidden;background:var(--butter-card);flex-shrink:0;display:grid;place-items:center;font-size:0.62rem;font-weight:700;color:var(--navy);">
                      ${m.image ? `<img src="../${UI.esc(m.image)}" alt="" style="width:100%;height:100%;object-fit:cover;" />` : 'NO IMG'}
                    </div>
                    <div>
                      <strong>${UI.esc(m.name)}</strong>
                      ${(m.tags || []).length ? `<div style="margin-top:2px;">${UI.tagsHTML(m.tags.slice(0, 2))}</div>` : ''}
                    </div>
                  </div>
                </td>
                <td>${UI.esc(catLabel)}</td>
                <td>${UI.dietMarkHTML(m.dietary)}</td>
                <td class="mono">${m.priceVariants && m.priceVariants.length
                  ? m.priceVariants.map(v => `${v.label}: ${UI.formatMoney(v.price)}`).join('<br>')
                  : UI.formatMoney(m.price)}</td>
                <td>
                  <button type="button" class="btn btn-sm ${m.available !== false ? 'btn-sage' : 'btn-outline'} toggle-avail" data-id="${UI.esc(m.id)}">
                    ${m.available !== false ? 'In Stock' : 'Out of Stock'}
                  </button>
                </td>
                <td>
                  <div style="display:flex;gap:6px;">
                    <button type="button" class="btn btn-outline btn-sm edit-item" data-id="${UI.esc(m.id)}">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm delete-item" data-id="${UI.esc(m.id)}">Delete</button>
                  </div>
                </td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>`;
  }

  function openMenuItemModal(item) {
    document.getElementById('mi-modal-title').textContent = item ? 'Edit Menu Item' : 'Add Menu Item';
    document.getElementById('mi-id').value = item ? item.id : '';
    document.getElementById('mi-name').value = item ? item.name : '';
    document.getElementById('mi-cat').value = item ? item.category : 'burgers';
    document.getElementById('mi-diet').value = item ? item.dietary : 'veg';
    document.getElementById('mi-price').value = (item && item.price !== null && item.price !== undefined) ? item.price : '';
    document.getElementById('mi-image').value = (item && item.image) ? item.image : '';
    document.getElementById('mi-desc').value = item ? (item.description || '') : '';
    document.getElementById('mi-tags').value = item ? (item.tags || []).join(', ') : '';
    document.getElementById('mi-available').checked = item ? item.available !== false : true;
    document.getElementById('mi-featured').checked = item ? !!item.featured : false;
    document.getElementById('menu-item-modal').classList.add('open');
  }

  document.getElementById('btn-add-menu-item').addEventListener('click', () => openMenuItemModal(null));
  document.getElementById('admin-menu-search').addEventListener('input', renderMenuAdmin);
  document.getElementById('admin-menu-cat').addEventListener('change', renderMenuAdmin);

  document.getElementById('admin-menu-table-wrap').addEventListener('click', (e) => {
    const toggle = e.target.closest('.toggle-avail');
    if (toggle) {
      const m = Store.getMenuItem(toggle.dataset.id);
      if (!m) return;
      Store.saveMenuItem({ id: m.id, available: m.available === false });
      UI.toast(`${m.name} marked ${m.available === false ? 'In Stock' : 'Out of Stock'}`, 'success');
      renderMenuAdmin();
      return;
    }
    const edit = e.target.closest('.edit-item');
    if (edit) {
      const m = Store.getMenuItem(edit.dataset.id);
      if (m) openMenuItemModal(m);
      return;
    }
    const del = e.target.closest('.delete-item');
    if (del) {
      const m = Store.getMenuItem(del.dataset.id);
      if (m && confirm(`Delete "${m.name}" from the demo menu?`)) {
        Store.deleteMenuItem(m.id);
        UI.toast(`${m.name} deleted`, '');
        renderMenuAdmin();
      }
    }
  });

  document.getElementById('menu-item-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('mi-id').value;
    const rawPrice = document.getElementById('mi-price').value.trim();
    const price = rawPrice === '' ? null : Number(rawPrice);
    const existing = id ? Store.getMenuItem(id) : null;
    const rawTags = document.getElementById('mi-tags').value.split(',').map(t => t.trim()).filter(Boolean);
    const cleanTags = price !== null ? rawTags.filter(t => t.toLowerCase() !== 'price tbc') : rawTags;

    Store.saveMenuItem({
      id: id || ('item-' + Date.now()),
      name: document.getElementById('mi-name').value.trim(),
      category: document.getElementById('mi-cat').value,
      dietary: document.getElementById('mi-diet').value,
      price,
      pricePending: price === null,
      priceVariants: existing ? existing.priceVariants : null,
      addons: existing ? existing.addons : [],
      description: document.getElementById('mi-desc').value.trim(),
      tags: cleanTags,
      image: document.getElementById('mi-image').value,
      available: document.getElementById('mi-available').checked,
      featured: document.getElementById('mi-featured').checked
    });

    document.getElementById('menu-item-modal').classList.remove('open');
    UI.toast(`Menu item saved`, 'success');
    renderMenuAdmin();
  });

  // ---- 4. TABLES CRUD ----
  function renderTables() {
    const tables = Store.getTables();
    document.getElementById('admin-tables-grid').innerHTML = tables.map(t => `
      <div class="table-card">
        <div class="table-card-head">
          <h3>${UI.esc(t.id)}</h3>
          <span class="status-badge status-${UI.esc(t.status)}">${UI.esc(t.status)}</span>
        </div>
        <div style="font-size:0.9rem;">
          <strong>${UI.esc(t.label)}</strong> &bull; ${t.capacity} Seats<br>
          <span class="muted">${UI.esc(t.zone)}</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
          <button type="button" class="btn btn-outline btn-sm edit-table" data-id="${UI.esc(t.id)}">Edit</button>
          <button type="button" class="btn btn-butter btn-sm" data-goto="qr">QR Code</button>
          <button type="button" class="btn btn-danger btn-sm delete-table" data-id="${UI.esc(t.id)}">Delete</button>
        </div>
      </div>`).join('');
  }

  function openTableModal(tbl) {
    document.getElementById('tbl-modal-title').textContent = tbl ? `Edit ${tbl.id}` : 'Add Table';
    document.getElementById('tbl-id').value = tbl ? tbl.id : '';
    document.getElementById('tbl-id').readOnly = !!tbl;
    document.getElementById('tbl-label').value = tbl ? tbl.label : '';
    document.getElementById('tbl-capacity').value = tbl ? tbl.capacity : 4;
    document.getElementById('tbl-status').value = tbl ? tbl.status : 'Available';
    document.getElementById('tbl-zone').value = tbl ? tbl.zone : 'Main Dining';
    document.getElementById('table-modal').classList.add('open');
  }

  document.getElementById('btn-add-table').addEventListener('click', () => openTableModal(null));
  document.getElementById('admin-tables-grid').addEventListener('click', (e) => {
    const ed = e.target.closest('.edit-table');
    if (ed) {
      const t = Store.getTables().find(x => x.id === ed.dataset.id);
      if (t) openTableModal(t);
      return;
    }
    const del = e.target.closest('.delete-table');
    if (del && confirm(`Delete table ${del.dataset.id}?`)) {
      Store.deleteTable(del.dataset.id);
      UI.toast(`Table ${del.dataset.id} deleted`, '');
      renderTables();
    }
  });
  document.getElementById('table-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('tbl-id').value.toUpperCase().trim();
    if (!id) return;
    Store.saveTable({
      id,
      label: document.getElementById('tbl-label').value.trim(),
      capacity: document.getElementById('tbl-capacity').value,
      status: document.getElementById('tbl-status').value,
      zone: document.getElementById('tbl-zone').value.trim()
    });
    document.getElementById('table-modal').classList.remove('open');
    UI.toast(`Table ${id} saved`, 'success');
    renderTables();
  });

  // ---- 5. QR CODES ----
  function downloadQRCode(container, tableId) {
    const canvas = container.querySelector('canvas');
    const img = container.querySelector('img');
    // Build a printable branded PNG card on an offscreen canvas
    const out = document.createElement('canvas');
    out.width = 420; out.height = 510;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#FFF9EA';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.fillStyle = '#17264D';
    ctx.fillRect(0, 0, out.width, 86);
    ctx.fillStyle = '#F9E3A5';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Celia Bistro', 210, 44);
    ctx.fillStyle = '#FFF9EA';
    ctx.font = '14px sans-serif';
    ctx.fillText('Scan to Order Directly From Your Table', 210, 68);

    const drawQr = (srcEl) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(60, 114, 300, 300);
      ctx.drawImage(srcEl, 75, 129, 270, 270);
      ctx.fillStyle = '#17264D';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(`TABLE ${tableId}`, 210, 456);
      ctx.fillStyle = '#5C584F';
      ctx.font = '13px sans-serif';
      ctx.fillText(`menu.html?table=${tableId}`, 210, 482);
      const a = document.createElement('a');
      a.download = `the-celia-bistro-QR-${tableId}.png`;
      a.href = out.toDataURL('image/png');
      a.click();
    };

    if (canvas) {
      drawQr(canvas);
    } else if (img) {
      drawQr(img);
    } else {
      UI.toast('QR code unavailable offline — check internet connection for QR library.', 'error');
    }
  }

  function renderQRCodes() {
    const tables = Store.getTables();
    const grid = document.getElementById('admin-qr-grid');
    grid.innerHTML = tables.map(t => {
      const url = UI.buildOrderMenuUrl(t.id);
      return `
        <div class="qr-card" data-tid="${UI.esc(t.id)}">
          <div style="display:flex;align-items:center;justify-content:space-between;width:100%;">
            <strong style="font-family:var(--font-display);font-size:1.3rem;color:var(--navy);">${UI.esc(t.id)}</strong>
            <span class="status-badge status-${UI.esc(t.status)}">${UI.esc(t.status)}</span>
          </div>
          <div class="qr-canvas-box" id="qr-box-${UI.esc(t.id)}"></div>
          <div class="qr-url-label">${UI.esc(url)}</div>
          <div style="display:flex;gap:8px;width:100%;">
            <button type="button" class="btn btn-primary btn-sm btn-dl-qr" data-id="${UI.esc(t.id)}" style="flex:1;">Download PNG</button>
            <a href="../menu.html?table=${encodeURIComponent(t.id)}" class="btn btn-outline btn-sm" style="flex:1;">Open Menu</a>
          </div>
        </div>`;
    }).join('');

    tables.forEach(t => {
      const url = UI.buildOrderMenuUrl(t.id);
      UI.renderQRInto(document.getElementById(`qr-box-${t.id}`), url, 156);
    });

    grid.querySelectorAll('.btn-dl-qr').forEach(btn => {
      btn.addEventListener('click', () => {
        const box = document.getElementById(`qr-box-${btn.dataset.id}`);
        downloadQRCode(box, btn.dataset.id);
      });
    });
  }

  // ---- 6. RESERVATIONS ----
  function renderReservations() {
    const q = (document.getElementById('rsv-search').value || '').trim().toLowerCase();
    const st = document.getElementById('rsv-status-filter').value;
    let list = Store.getReservations();
    if (st !== 'all') list = list.filter(r => r.status === st);
    if (q) list = list.filter(r => `${r.id} ${r.name} ${r.phone} ${r.tableId}`.toLowerCase().includes(q));
    document.getElementById('rsv-count-label').textContent = `Showing ${list.length} reservation${list.length !== 1 ? 's' : ''}`;

    document.getElementById('admin-rsv-table-wrap').innerHTML = list.length ? `
      <table class="data-table">
        <thead><tr><th>Booking ID</th><th>Guest</th><th>Date &amp; Time</th><th>Guests / Table</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          ${list.map(r => `
            <tr>
              <td><strong>${UI.esc(r.id)}</strong>${r.isSample ? `<br><span class="tag tag-sample" style="font-size:0.62rem;">Sample</span>` : ''}</td>
              <td><strong>${UI.esc(r.name)}</strong><div class="field-hint">${UI.esc(r.phone)}</div>${r.requests ? `<div class="field-hint">"${UI.esc(r.requests)}"</div>` : ''}</td>
              <td><strong>${UI.esc(r.date)}</strong><div class="field-hint">${UI.esc(r.time)}</div></td>
              <td>${r.guests} guests &bull; <strong>${UI.esc(r.tableId)}</strong></td>
              <td><span class="status-badge status-${UI.esc(r.status)}">${UI.esc(r.status)}</span></td>
              <td>
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-sage btn-sm rsv-action" data-id="${UI.esc(r.id)}" data-st="Approved" ${r.status === 'Approved' ? 'disabled' : ''}>Approve</button>
                  <button type="button" class="btn btn-outline btn-sm rsv-action" data-id="${UI.esc(r.id)}" data-st="Rejected" ${r.status === 'Rejected' ? 'disabled' : ''}>Reject</button>
                  <button type="button" class="btn btn-danger btn-sm rsv-action" data-id="${UI.esc(r.id)}" data-st="Cancelled" ${r.status === 'Cancelled' ? 'disabled' : ''}>Cancel</button>
                </div>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>` : `<div class="empty-state"><h3>No matching reservations</h3></div>`;
  }

  document.getElementById('admin-rsv-table-wrap').addEventListener('click', (e) => {
    const btn = e.target.closest('.rsv-action');
    if (!btn) return;
    const res = Store.updateReservationStatus(btn.dataset.id, btn.dataset.st);
    if (res && res.error) { UI.toast(res.error, 'error'); return; }
    UI.toast(`Reservation ${btn.dataset.id} → ${btn.dataset.st}`, 'success');
    refreshAllVisible();
  });
  document.getElementById('rsv-search').addEventListener('input', renderReservations);
  document.getElementById('rsv-status-filter').addEventListener('change', renderReservations);

  // ---- 7. CUSTOMERS ----
  function renderCustomers() {
    const list = Store.getCustomers();
    document.getElementById('admin-customers-wrap').innerHTML = list.length ? `
      <table class="data-table">
        <thead><tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Demo Spend</th><th>Last Order</th><th>History</th></tr></thead>
        <tbody>
          ${list.map(c => `
            <tr>
              <td><strong>${UI.esc(c.name)}</strong>${c.isSampleOnly ? ` <span class="tag tag-sample">Sample</span>` : ''}</td>
              <td>${UI.esc(c.phone)}</td>
              <td>${c.ordersCount}</td>
              <td class="mono"><strong>${UI.formatMoney(c.totalSpend)}</strong></td>
              <td class="field-hint">${UI.formatDateTime(c.lastOrderAt)}</td>
              <td><button type="button" class="btn btn-outline btn-sm view-cust" data-phone="${UI.esc(c.phone)}">View Orders</button></td>
            </tr>`).join('')}
        </tbody>
      </table>` : `<div class="empty-state"><h3>No customer records yet</h3></div>`;

    document.querySelectorAll('.view-cust').forEach(btn => {
      btn.addEventListener('click', () => {
        const phone = btn.dataset.phone;
        const orders = Store.getOrders().filter(o => o.phone === phone);
        document.getElementById('cm-title').textContent = orders[0]?.customerName || 'Customer History';
        document.getElementById('cm-body').innerHTML = orders.map(o => `
          <div style="padding:12px;border:1px solid var(--border);border-radius:8px;margin-bottom:10px;background:var(--white);font-size:0.86rem;">
            <div style="display:flex;justify-content:space-between;">
              <strong>${UI.esc(o.id)} (${UI.esc(o.orderType)})</strong>
              <span class="status-badge status-${UI.esc(o.status)}">${UI.esc(o.status)}</span>
            </div>
            <div class="field-hint" style="margin:4px 0;">${UI.formatDateTime(o.createdAt)}</div>
            <div>${o.items.map(i => `${i.qty}× ${UI.esc(i.name)}`).join(', ')}</div>
            <div class="mono" style="margin-top:4px;font-weight:700;">Total: ${UI.formatMoney(o.total)}</div>
          </div>`).join('');
        document.getElementById('customer-modal').classList.add('open');
      });
    });
  }

  // ---- 8. ANALYTICS (Chart.js) ----
  function renderAnalytics() {
    const st = computeStats();
    document.getElementById('analytics-kpis').innerHTML = `
      <div class="kpi-card"><span class="kpi-label">Demo Total Revenue</span><div class="kpi-value">${UI.formatMoney(st.revenue)}</div><span class="kpi-sub">Sample + new local orders</span></div>
      <div class="kpi-card"><span class="kpi-label">Average Order Value</span><div class="kpi-value">${UI.formatMoney(st.avgOrder)}</div><span class="kpi-sub">Across non-cancelled orders</span></div>
      <div class="kpi-card"><span class="kpi-label">Top Dish</span><div class="kpi-value" style="font-size:1.3rem;">${UI.esc(st.popular[0]?.[0] || '—')}</div><span class="kpi-sub">${st.popular[0]?.[1] || 0} units ordered</span></div>
      <div class="kpi-card"><span class="kpi-label">Est. Fee Saved</span><div class="kpi-value text-sage">${UI.formatMoney(st.estCommissionSaved)}</div><span class="kpi-sub">At ${Store.getSettings().commissionSavingsRate || 28}% comparison</span></div>`;

    if (!window.Chart) return;
    destroyChart('an-rev');
    charts['an-rev'] = new Chart(document.getElementById('chart-analytics-revenue'), {
      type: 'line',
      data: {
        labels: st.daily.map(d => d.label),
        datasets: [{
          label: 'Revenue (₹)',
          data: st.daily.map(d => d.total),
          borderColor: '#C83E32',
          backgroundColor: 'rgba(200, 62, 50, 0.14)',
          tension: 0.35,
          fill: true
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
    });

    destroyChart('an-cat');
    const catKeys = Object.keys(st.catCount);
    charts['an-cat'] = new Chart(document.getElementById('chart-analytics-categories'), {
      type: 'doughnut',
      data: {
        labels: catKeys,
        datasets: [{
          data: Object.values(st.catCount),
          backgroundColor: ['#17264D', '#C83E32', '#5A8272', '#E2B44B', '#3E5C9A', '#B56B45', '#7F9E92', '#8E354A']
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });

    destroyChart('an-pop');
    const top7 = st.popular.slice(0, 7);
    charts['an-pop'] = new Chart(document.getElementById('chart-analytics-popular'), {
      type: 'bar',
      data: {
        labels: top7.map(x => x[0]),
        datasets: [{ label: 'Units Ordered', data: top7.map(x => x[1]), backgroundColor: '#5A8272', borderRadius: 5 }]
      },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, ticks: { stepSize: 1 } } } }
    });
  }

  // ---- 9. SETTINGS ----
  function renderSettings() {
    const s = Store.getSettings();
    document.getElementById('st-name').value = s.name || '';
    document.getElementById('st-address').value = s.address || '';
    document.getElementById('st-phone').value = s.phone || '';
    document.getElementById('st-instagram').value = s.instagram || '';
    document.getElementById('st-hours').value = s.hours || '';
    document.getElementById('st-delivery').value = s.deliveryFeeDemo || 0;
    document.getElementById('st-savings').value = s.commissionSavingsRate || 28;
  }

  document.getElementById('settings-form').addEventListener('submit', (e) => {
    e.preventDefault();
    Store.saveSettings({
      name: document.getElementById('st-name').value.trim(),
      address: document.getElementById('st-address').value.trim(),
      phone: document.getElementById('st-phone').value.trim(),
      instagram: document.getElementById('st-instagram').value.trim(),
      hours: document.getElementById('st-hours').value.trim(),
      deliveryFeeDemo: Number(document.getElementById('st-delivery').value || 0),
      commissionSavingsRate: Number(document.getElementById('st-savings').value || 28)
    });
    UI.toast('Settings saved to LocalStorage', 'success');
  });

  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    if (confirm('Reset all orders, menu edits, tables, reservations, and settings back to initial demo defaults?')) {
      Store.resetDemoData();
      UI.toast('Demo data restored to defaults', 'success');
      refreshAllVisible();
    }
  });

  function renderSection(sec) {
    updateNavBadges();
    if (sec === 'overview') renderOverview();
    else if (sec === 'orders') renderOrders();
    else if (sec === 'menu') renderMenuAdmin();
    else if (sec === 'tables') renderTables();
    else if (sec === 'qr') renderQRCodes();
    else if (sec === 'reservations') renderReservations();
    else if (sec === 'customers') renderCustomers();
    else if (sec === 'analytics') renderAnalytics();
    else if (sec === 'settings') renderSettings();
  }

  function refreshAllVisible() {
    updateNavBadges();
    renderSection(activeSection);
  }

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.closeModal)?.classList.remove('open'));
  });
  document.querySelectorAll('.modal-backdrop').forEach(m => {
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open'); });
  });

  window.addEventListener('storage', () => refreshAllVisible());

  populateMenuSelects();
  refreshAllVisible();
})();
