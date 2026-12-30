/* ============================================================
   The Celia Bistro — Demo Admin Authentication Logic
   Frontend-only LocalStorage simulation for client demo.
   ============================================================ */

(function () {
  const Store = window.CeliaStore;
  const creds = window.CELIA_DATA.ADMIN_CREDENTIALS;

  const form = document.getElementById('admin-login-form');
  if (!form) return;

  // Already logged in? Go straight to dashboard
  if (Store.getAdminSession()) {
    window.location.href = 'dashboard.html';
    return;
  }

  document.getElementById('fill-demo-btn')?.addEventListener('click', () => {
    document.getElementById('login-email').value = creds.email;
    document.getElementById('login-password').value = creds.password;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const err = document.getElementById('login-error');
    err.style.display = 'none';
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const res = Store.loginAdmin(email, password);
    if (!res.ok) {
      err.textContent = res.error;
      err.style.display = 'flex';
      return;
    }
    window.location.href = 'dashboard.html';
  });
})();
