/* ============================================================
   The Celia Bistro — Table Reservation Page Controller
   Includes overlap prevention per table (90-min window)
   ============================================================ */

(function () {
  const Store = window.CeliaStore;
  const UI = window.CeliaUI;

  UI.renderHeader('reservation');
  UI.renderFooter();

  const settings = Store.getSettings();
  document.getElementById('rv-address').textContent = settings.address;
  document.getElementById('rv-hours').textContent = settings.hours;

  const dateInput = document.getElementById('rv-date');
  const timeInput = document.getElementById('rv-time');
  const guestsInput = document.getElementById('rv-guests');
  const tableSelect = document.getElementById('rv-table');
  const availNote = document.getElementById('rv-availability-note');
  const errBox = document.getElementById('rv-error');
  const form = document.getElementById('reservation-form');
  const confirmBox = document.getElementById('rv-confirmation');

  const todayStr = new Date().toISOString().slice(0, 10);
  dateInput.min = todayStr;
  dateInput.value = todayStr;

  function populateTables() {
    const tables = Store.getTables();
    const date = dateInput.value;
    const time = timeInput.value;
    const guests = Number(guestsInput.value || 2);
    const current = tableSelect.value;

    tableSelect.innerHTML = `<option value="">Auto-assign best available table</option>` + tables.map(t => {
      const conflict = Store.hasTableConflict(t.id, date, time);
      const label = `${t.id} — ${t.label} (${t.capacity} seats, ${t.zone})${conflict ? ' [Booked]' : ''}`;
      return `<option value="${UI.esc(t.id)}" ${current === t.id ? 'selected' : ''} ${conflict ? 'disabled' : ''}>${UI.esc(label)}</option>`;
    }).join('');

    const availCount = tables.filter(t => t.capacity >= guests && !Store.hasTableConflict(t.id, date, time)).length;
    if (availCount > 0) {
      availNote.className = 'alert alert-success';
      availNote.innerHTML = `<strong>${availCount} table${availCount > 1 ? 's' : ''} available</strong> for ${guests} guest${guests > 1 ? 's' : ''} at ${time} on ${date} (90-min overlap check).`;
    } else {
      availNote.className = 'alert alert-warn';
      availNote.innerHTML = `All tables fitting ${guests} guests have bookings near ${time} on ${date}. Try another slot or smaller party size.`;
    }
  }

  function renderRecent() {
    const list = Store.getReservations().slice(0, 4);
    const wrap = document.getElementById('rv-recent-list');
    if (!list.length) {
      wrap.innerHTML = `<p class="muted" style="font-size:0.86rem;">No reservations yet.</p>`;
      return;
    }
    wrap.innerHTML = list.map(r => `
      <div style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:var(--white);font-size:0.82rem;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong class="text-navy">${UI.esc(r.id)} · ${UI.esc(r.tableId)}</strong>
          <span class="status-badge status-${UI.esc(r.status)}">${UI.esc(r.status)}</span>
        </div>
        <div class="muted" style="margin-top:3px;">${UI.esc(r.date)} at ${UI.esc(r.time)} &bull; ${r.guests} guests</div>
        <div style="font-size:0.74rem;color:var(--ink-subtle);margin-top:2px;">${UI.esc(r.name)}${r.isSample ? ' (Sample)' : ''}</div>
      </div>
    `).join('');
  }

  [dateInput, timeInput, guestsInput].forEach(el => el.addEventListener('change', populateTables));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errBox.style.display = 'none';

    const payload = {
      name: document.getElementById('rv-name').value.trim(),
      phone: document.getElementById('rv-phone').value.trim(),
      date: dateInput.value,
      time: timeInput.value,
      guests: Number(guestsInput.value),
      tableId: tableSelect.value,
      requests: document.getElementById('rv-requests').value.trim()
    };

    const res = Store.createReservation(payload);
    if (res.error) {
      errBox.textContent = res.error;
      errBox.style.display = 'flex';
      return;
    }

    const b = res.booking;
    form.style.display = 'none';
    confirmBox.style.display = 'block';
    confirmBox.innerHTML = `
      <div class="alert alert-success" style="margin-bottom:16px;">
        <div><strong>Reservation Request Saved!</strong> Your booking ID is <strong>${UI.esc(b.id)}</strong>.</div>
      </div>
      <div style="background:#f8f3e5;padding:18px;border-radius:10px;display:grid;gap:10px;font-size:0.92rem;margin-bottom:18px;">
        <div><span class="field-hint">Booking ID</span><div style="font-weight:800;font-size:1.2rem;color:var(--navy);">${UI.esc(b.id)}</div></div>
        <div><span class="field-hint">Guest</span><div><strong>${UI.esc(b.name)}</strong> (${UI.esc(b.phone)})</div></div>
        <div><span class="field-hint">Date &amp; Time</span><div>${UI.esc(b.date)} at ${UI.esc(b.time)}</div></div>
        <div><span class="field-hint">Party &amp; Assigned Table</span><div>${b.guests} Guests &mdash; <strong>Table ${UI.esc(b.tableId)}</strong></div></div>
        <div><span class="field-hint">Status</span><div><span class="status-badge status-${UI.esc(b.status)}">${UI.esc(b.status)}</span></div></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" id="rv-new-btn">Make Another Reservation</button>
        <a href="menu.html?table=${encodeURIComponent(b.tableId)}" class="btn btn-outline">Preview Menu for ${UI.esc(b.tableId)}</a>
      </div>`;

    document.getElementById('rv-new-btn')?.addEventListener('click', () => {
      form.reset();
      dateInput.value = todayStr;
      confirmBox.style.display = 'none';
      form.style.display = 'grid';
      populateTables();
    });

    UI.toast(`Booking ${b.id} confirmed for Table ${b.tableId}`, 'success');
    renderRecent();
    populateTables();
  });

  window.addEventListener('storage', (e) => {
    if (e.key === Store.KEYS.reservations || e.key === Store.KEYS.tables) {
      populateTables();
      renderRecent();
    }
  });

  populateTables();
  renderRecent();
})();
