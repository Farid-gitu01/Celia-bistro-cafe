/* ============================================================
   The Celia Bistro — LocalStorage State & Data Store
   Manages Menu, Cart, Orders, Tables, Reservations, Settings,
   Active QR Table Session, and Demo Admin Auth.
   ============================================================ */

window.CeliaStore = (function () {
  const KEYS = {
    menu: 'celia_menu_v1',
    cart: 'celia_cart_v1',
    orders: 'celia_orders_v1',
    tables: 'celia_tables_v1',
    reservations: 'celia_reservations_v1',
    settings: 'celia_settings_v1',
    activeTable: 'celia_active_table_v1',
    adminSession: 'celia_admin_session_v1',
    initialized: 'celia_initialized_v1'
  };

  const DATA = window.CELIA_DATA;

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      console.warn('LocalStorage read error for', key, e);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      window.dispatchEvent(new CustomEvent('celia:store-updated', { detail: { key } }));
    } catch (e) {
      console.warn('LocalStorage write error for', key, e);
    }
  }

  function ensureInitialized() {
    if (!localStorage.getItem(KEYS.initialized)) {
      write(KEYS.menu, JSON.parse(JSON.stringify(DATA.MENU_ITEMS)));
      write(KEYS.tables, JSON.parse(JSON.stringify(DATA.DEFAULT_TABLES)));
      write(KEYS.orders, JSON.parse(JSON.stringify(DATA.SAMPLE_ORDERS)));
      write(KEYS.reservations, JSON.parse(JSON.stringify(DATA.SAMPLE_RESERVATIONS)));
      write(KEYS.settings, JSON.parse(JSON.stringify(DATA.RESTAURANT_DEFAULT)));
      write(KEYS.cart, []);
      localStorage.setItem(KEYS.initialized, 'true');
    }
  }

  function resetDemoData() {
    write(KEYS.menu, JSON.parse(JSON.stringify(DATA.MENU_ITEMS)));
    write(KEYS.tables, JSON.parse(JSON.stringify(DATA.DEFAULT_TABLES)));
    write(KEYS.orders, JSON.parse(JSON.stringify(DATA.SAMPLE_ORDERS)));
    write(KEYS.reservations, JSON.parse(JSON.stringify(DATA.SAMPLE_RESERVATIONS)));
    write(KEYS.settings, JSON.parse(JSON.stringify(DATA.RESTAURANT_DEFAULT)));
    write(KEYS.cart, []);
    localStorage.setItem(KEYS.initialized, 'true');
  }

  // ---- Settings ----
  function getSettings() {
    ensureInitialized();
    return Object.assign({}, DATA.RESTAURANT_DEFAULT, read(KEYS.settings, {}));
  }
  function saveSettings(next) {
    write(KEYS.settings, Object.assign({}, getSettings(), next));
  }

  // ---- Menu CRUD ----
  function getMenu() {
    ensureInitialized();
    return read(KEYS.menu, []);
  }
  function getMenuItem(id) {
    return getMenu().find(m => m.id === id) || null;
  }
  function saveMenuItem(item) {
    const list = getMenu();
    const idx = list.findIndex(m => m.id === item.id);
    if (idx >= 0) {
      list[idx] = Object.assign({}, list[idx], item);
    } else {
      item.id = item.id || ('item-' + Date.now());
      list.push(item);
    }
    write(KEYS.menu, list);
    return item;
  }
  function deleteMenuItem(id) {
    const list = getMenu().filter(m => m.id !== id);
    write(KEYS.menu, list);
  }

  // ---- Active Table (QR Ordering) ----
  function setActiveTable(tableId) {
    if (!tableId) {
      localStorage.removeItem(KEYS.activeTable);
      window.dispatchEvent(new CustomEvent('celia:store-updated', { detail: { key: KEYS.activeTable } }));
      return;
    }
    write(KEYS.activeTable, String(tableId).toUpperCase().trim());
  }
  function getActiveTable() {
    return read(KEYS.activeTable, '');
  }
  function detectTableFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const t = params.get('table');
    if (t) {
      const cleaned = t.toUpperCase().trim();
      setActiveTable(cleaned);
      return cleaned;
    }
    return getActiveTable();
  }

  // ---- Cart ----
  function getCart() {
    ensureInitialized();
    return read(KEYS.cart, []);
  }
  function cartKey(entry) {
    const addonKey = (entry.addons || []).map(a => a.name).sort().join('|');
    return `${entry.itemId}__${entry.variant || 'std'}__${addonKey}`;
  }
  function addToCart(entry) {
    const cart = getCart();
    const key = cartKey(entry);
    const idx = cart.findIndex(c => cartKey(c) === key);
    if (idx >= 0) {
      cart[idx].qty += entry.qty || 1;
    } else {
      cart.push({
        key,
        itemId: entry.itemId,
        name: entry.name,
        image: entry.image || '',
        dietary: entry.dietary || 'veg',
        variant: entry.variant || null,
        addons: entry.addons || [],
        unitPrice: Number(entry.unitPrice),
        qty: entry.qty || 1
      });
    }
    write(KEYS.cart, cart);
    return cart;
  }
  function updateCartQty(key, qty) {
    let cart = getCart();
    if (qty <= 0) {
      cart = cart.filter(c => c.key !== key);
    } else {
      const item = cart.find(c => c.key === key);
      if (item) item.qty = qty;
    }
    write(KEYS.cart, cart);
    return cart;
  }
  function removeFromCart(key) {
    write(KEYS.cart, getCart().filter(c => c.key !== key));
  }
  function clearCart() {
    write(KEYS.cart, []);
  }
  function getCartCount() {
    return getCart().reduce((sum, item) => sum + (item.qty || 0), 0);
  }
  function getCartSubtotal() {
    return getCart().reduce((sum, item) => sum + Number(item.unitPrice) * (item.qty || 0), 0);
  }

  // ---- Orders ----
  function getOrders() {
    ensureInitialized();
    return read(KEYS.orders, []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  function getOrderById(id) {
    if (!id) return null;
    const norm = String(id).trim().toUpperCase();
    return getOrders().find(o => o.id.toUpperCase() === norm) || null;
  }
  function generateOrderId() {
    const existing = getOrders();
    let maxNum = 2041;
    existing.forEach(o => {
      const m = String(o.id).match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });
    return 'CB-' + (maxNum + 1);
  }
  function createOrder(payload) {
    const orders = getOrders();
    const order = {
      id: generateOrderId(),
      isSample: false,
      customerName: payload.customerName.trim(),
      phone: payload.phone.trim(),
      orderType: payload.orderType,
      tableId: payload.tableId || '',
      deliveryAddress: payload.deliveryAddress || '',
      paymentMethod: payload.paymentMethod,
      specialInstructions: payload.specialInstructions || '',
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: payload.items,
      subtotal: Number(payload.subtotal),
      tax: Number(payload.tax || 0),
      deliveryFee: Number(payload.deliveryFee || 0),
      total: Number(payload.total)
    };
    orders.unshift(order);
    write(KEYS.orders, orders);

    // If dine-in with table, update table status to Occupied in demo
    if (order.orderType === 'Dine-in' && order.tableId) {
      updateTableStatus(order.tableId, 'Occupied');
    }
    return order;
  }
  function updateOrderStatus(orderId, status) {
    const orders = read(KEYS.orders, []);
    const order = orders.find(o => o.id === orderId);
    if (!order) return null;
    order.status = status;
    order.updatedAt = new Date().toISOString();
    write(KEYS.orders, orders);

    if (order.orderType === 'Dine-in' && order.tableId && (status === 'Completed' || status === 'Cancelled')) {
      const activeOthers = orders.some(o =>
        o.id !== orderId &&
        o.tableId === order.tableId &&
        o.orderType === 'Dine-in' &&
        !['Completed', 'Cancelled'].includes(o.status)
      );
      if (!activeOthers) updateTableStatus(order.tableId, 'Available');
    }
    return order;
  }

  // ---- Tables ----
  function getTables() {
    ensureInitialized();
    return read(KEYS.tables, []);
  }
  function saveTable(tbl) {
    const list = getTables();
    const id = String(tbl.id || '').toUpperCase().trim();
    const idx = list.findIndex(t => t.id === id);
    const clean = {
      id,
      label: tbl.label || ('Table ' + id.replace(/^T/i, '')),
      capacity: Math.max(1, parseInt(tbl.capacity, 10) || 2),
      zone: tbl.zone || 'Main Dining',
      status: tbl.status || 'Available'
    };
    if (idx >= 0) {
      list[idx] = clean;
    } else {
      list.push(clean);
    }
    write(KEYS.tables, list);
    return clean;
  }
  function updateTableStatus(id, status) {
    const list = getTables();
    const t = list.find(x => x.id === id);
    if (t) {
      t.status = status;
      write(KEYS.tables, list);
    }
  }
  function deleteTable(id) {
    write(KEYS.tables, getTables().filter(t => t.id !== id));
  }

  // ---- Reservations ----
  function getReservations() {
    ensureInitialized();
    return read(KEYS.reservations, []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  function toMinutes(timeStr) {
    const [h, m] = String(timeStr || '00:00').split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  }
  // Check overlapping reservations for same table (90-minute dining window in demo logic)
  function hasTableConflict(tableId, date, time, excludeId) {
    if (!tableId || !date || !time) return false;
    const reqMin = toMinutes(time);
    return getReservations().some(r => {
      if (excludeId && r.id === excludeId) return false;
      if (r.status === 'Rejected' || r.status === 'Cancelled') return false;
      if (r.tableId !== tableId || r.date !== date) return false;
      return Math.abs(toMinutes(r.time) - reqMin) < 90;
    });
  }
  function findAvailableTable(date, time, guests) {
    const tables = getTables().sort((a, b) => a.capacity - b.capacity);
    const fits = tables.filter(t => t.capacity >= Number(guests || 1));
    const pool = fits.length ? fits : tables;
    return pool.find(t => !hasTableConflict(t.id, date, time)) || null;
  }
  function createReservation(payload) {
    const list = getReservations();
    const preferredTable = payload.tableId || '';
    let assignedTable = preferredTable;

    if (preferredTable) {
      if (hasTableConflict(preferredTable, payload.date, payload.time)) {
        return { error: `Table ${preferredTable} is already booked within 90 minutes of ${payload.time} on ${payload.date}. Please choose another table or time slot.` };
      }
    } else {
      const auto = findAvailableTable(payload.date, payload.time, payload.guests);
      if (!auto) {
        return { error: `All tables fitting ${payload.guests} guests are booked around ${payload.time} on ${payload.date}. Please select a different time.` };
      }
      assignedTable = auto.id;
    }

    let maxNum = 503;
    list.forEach(r => {
      const m = String(r.id).match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });

    const booking = {
      id: 'RSV-' + (maxNum + 1),
      isSample: false,
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      date: payload.date,
      time: payload.time,
      guests: Number(payload.guests),
      tableId: assignedTable,
      requests: (payload.requests || '').trim(),
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    list.unshift(booking);
    write(KEYS.reservations, list);
    return { booking };
  }
  function updateReservationStatus(id, status) {
    const list = read(KEYS.reservations, []);
    const r = list.find(x => x.id === id);
    if (!r) return null;
    if (status === 'Approved' && hasTableConflict(r.tableId, r.date, r.time, r.id)) {
      return { error: `Overlap conflict: Table ${r.tableId} already has an active reservation near ${r.time} on ${r.date}.` };
    }
    r.status = status;
    write(KEYS.reservations, list);
    return { booking: r };
  }

  // ---- Customers derived from Orders ----
  function getCustomers() {
    const map = {};
    getOrders().forEach(o => {
      const key = (o.phone || o.customerName).replace(/\s+/g, '');
      if (!map[key]) {
        map[key] = {
          name: o.customerName,
          phone: o.phone,
          ordersCount: 0,
          totalSpend: 0,
          lastOrderAt: o.createdAt,
          isSampleOnly: true,
          orderIds: []
        };
      }
      map[key].ordersCount += 1;
      if (o.status !== 'Cancelled') map[key].totalSpend += Number(o.total || 0);
      if (new Date(o.createdAt) > new Date(map[key].lastOrderAt)) {
        map[key].lastOrderAt = o.createdAt;
        map[key].name = o.customerName;
      }
      if (!o.isSample) map[key].isSampleOnly = false;
      map[key].orderIds.push(o.id);
    });
    return Object.values(map).sort((a, b) => b.totalSpend - a.totalSpend);
  }

  // ---- Admin Demo Auth ----
  function loginAdmin(email, password) {
    const creds = DATA.ADMIN_CREDENTIALS;
    if (String(email).trim().toLowerCase() === creds.email.toLowerCase() && password === creds.password) {
      const session = { email: creds.email, loggedInAt: new Date().toISOString(), role: 'Owner (Demo)' };
      write(KEYS.adminSession, session);
      return { ok: true, session };
    }
    return { ok: false, error: 'Invalid demo credentials. Use theceliabistro@owner.com / theceliabistro@123' };
  }
  function getAdminSession() {
    return read(KEYS.adminSession, null);
  }
  function logoutAdmin() {
    localStorage.removeItem(KEYS.adminSession);
    window.dispatchEvent(new CustomEvent('celia:store-updated', { detail: { key: KEYS.adminSession } }));
  }

  ensureInitialized();

  return {
    KEYS,
    resetDemoData,
    getSettings,
    saveSettings,
    getMenu,
    getMenuItem,
    saveMenuItem,
    deleteMenuItem,
    setActiveTable,
    getActiveTable,
    detectTableFromUrl,
    getCart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    getCartCount,
    getCartSubtotal,
    getOrders,
    getOrderById,
    createOrder,
    updateOrderStatus,
    getTables,
    saveTable,
    updateTableStatus,
    deleteTable,
    getReservations,
    hasTableConflict,
    findAvailableTable,
    createReservation,
    updateReservationStatus,
    getCustomers,
    loginAdmin,
    getAdminSession,
    logoutAdmin
  };
})();
