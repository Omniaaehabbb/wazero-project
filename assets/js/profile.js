// store_dashboard.js - Unified Dashboard + Profile Handling

document.addEventListener('DOMContentLoaded', () => {
  initSidebarToggle();
  initLogout();
  initSearch();

  // مراقبة الـ content-area لتفعيل أي صفحة تم تحميلها ديناميكيًا
  observeContentArea();
});

/* ================================
   Sidebar Toggle
================================ */
function initSidebarToggle() {
  const toggle = document.getElementById('toggleSidebar');
  const sidebar = document.getElementById('sidebar');
  if (!toggle || !sidebar) return;

  toggle.addEventListener('click', () => {
    sidebar.classList.toggle("collapsed");
  });
}

/* ================================
   Logout
================================ */
function initLogout() {
  const btn = document.getElementById('logoutButton');
  if (!btn) return;

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('loggedIn');
      window.location.href = 'login_signup_page.html';
    }
  });
}

/* ================================
   Search (Dashboard Only)
================================ */
function initSearch() {
  const form = document.getElementById('searchForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('searchInput').value.trim().toLowerCase();
    const tbody = document.querySelector('#ordersTable tbody');
    if (!tbody) return;

    if (!q) return renderOrdersTable();

    const filtered = sampleOrders.filter(o =>
      o.id.toLowerCase().includes(q) ||
      o.customer.toLowerCase().includes(q)
    );

    tbody.innerHTML = '';
    filtered.forEach(order => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${order.id}</td>
        <td>${order.customer}</td>
        <td>${order.items}</td>
        <td>EGP ${order.total.toFixed(2)}</td>
        <td>${statusBadge(order.status)}</td>
        <td>${order.date}</td>
        <td><button class="btn btn-sm btn-outline-secondary view-order">View</button></td>
      `;
      tbody.appendChild(tr);
    });
  });
}

/* ================================
   Orders Table Data + Render
================================ */
const sampleOrders = [
  { id:'#WZO-1234', customer:'Fresh Foods Inc.', items:12, total:450.00, status:'Delivered', date:'2024-07-28' },
  { id:'#WZO-1235', customer:'Green Grocer', items:5, total:120.50, status:'Pending', date:'2024-07-27' },
  { id:'#WZO-1236', customer:'Corner Store', items:8, total:210.00, status:'Delivered', date:'2024-07-27' },
  { id:'#WZO-1237', customer:'Daily Mart', items:3, total:75.20, status:'Cancelled', date:'2024-07-26' },
  { id:'#WZO-1238', customer:'Super Save', items:15, total:690.00, status:'Delivered', date:'2024-07-25' },
];

function renderOrdersTable() {
  const tbody = document.querySelector('#ordersTable tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  sampleOrders.forEach(order => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${order.id}</td>
      <td>${order.customer}</td>
      <td>${order.items}</td>
      <td>EGP ${order.total.toFixed(2)}</td>
      <td>${statusBadge(order.status)}</td>
      <td>${order.date}</td>
      <td><button class="btn btn-sm btn-outline-secondary view-order">View</button></td>
    `;
    tbody.appendChild(tr);
  });

  document.querySelectorAll('.view-order').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const order = sampleOrders[idx];
      alert(`Opening order ${order.id} — redirecting to details page (demo).`);
    });
  });
}

function statusBadge(status) {
  if (status === 'Delivered') return `<span class="badge bg-success">${status}</span>`;
  if (status === 'Pending') return `<span class="badge bg-warning text-dark">${status}</span>`;
  if (status === 'Cancelled') return `<span class="badge bg-danger">${status}</span>`;
  return `<span class="badge bg-secondary">${status}</span>`;
}

/* ================================
   Observe content area for dynamic pages
================================ */
function observeContentArea() {
  const observer = new MutationObserver(() => {
    // Dashboard table
    if (document.querySelector('#ordersTable')) renderOrdersTable();

    // Profile page
    if (document.querySelector('#avatarInput')) initProfilePage();
  });

  observer.observe(document.getElementById('content-area'), { childList: true, subtree: true });
}

/* ================================
   Profile Page Handlers
================================ */
function initProfilePage() {
  /** STORE INFO **/
  const storeForm = document.getElementById('storeForm');
  if (storeForm) {
    storeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const profile = getProfile();
      profile.storeName = val('storeName');
      profile.email = val('storeEmail');
      profile.phone = val('storePhone');
      profile.website = val('storeWebsite');
      profile.address = val('storeAddress');
      saveProfile(profile);
      refreshProfileDisplay();
      showToast('Store info saved.');
    });
  }

  const resetBtn = document.getElementById('resetStore');
  if (resetBtn) resetBtn.addEventListener('click', loadProfileWithToast);

  /** PASSWORD **/
  const pwdForm = document.getElementById('passwordForm');
  if (pwdForm) pwdForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const current = val('currentPassword');
    const newP = val('newPassword');
    const confirm = val('confirmNewPassword');
    if (!current || !newP || !confirm) return showToast('Fill all password fields.');
    if (newP !== confirm) return showToast('New passwords do not match.');

    const profile = getProfile();
    if (profile.passwordHash) {
      const currHash = await hashPassword(current);
      if (currHash !== profile.passwordHash) return showToast('Current password incorrect.');
    }

    profile.passwordHash = await hashPassword(newP);
    saveProfile(profile);
    pwdForm.reset();
    showToast('Password updated.');
  });

  /** AVATAR **/
  const uploadBtn = document.getElementById('uploadAvatarBtn');
  if (uploadBtn) uploadBtn.addEventListener('click', () => {
    const input = qs('#avatarInput');
    if (!input.files.length) return showToast('Select an image first.');
    const reader = new FileReader();
    reader.onload = e => {
      const p = getProfile();
      p.avatar = e.target.result;
      saveProfile(p);
      refreshProfileDisplay();
      showToast('Avatar updated.');
    };
    reader.readAsDataURL(input.files[0]);
  });

  const removeBtn = document.getElementById('removeAvatarBtn');
  if (removeBtn) removeBtn.addEventListener('click', () => {
    if (!confirm('Remove avatar?')) return;
    const p = getProfile();
    p.avatar = null;
    saveProfile(p);
    refreshProfileDisplay();
    showToast('Avatar removed.');
  });

  /** PREFERENCES **/
  const savePrefsBtn = document.getElementById('savePrefs');
  if (savePrefsBtn) savePrefsBtn.addEventListener('click', () => {
    const p = getProfile();
    p.notifyOrders = checked('notifyOrders');
    p.notifyShipments = checked('notifyShipments');
    p.twoFactor = checked('twoFactor');
    saveProfile(p);
    showToast('Preferences saved.');
  });

  /** EXPORT / DELETE **/
  const exportBtn = document.getElementById('exportProfile');
  if (exportBtn) exportBtn.addEventListener('click', () => {
    const json = JSON.stringify(getProfile(), null, 2);
    downloadBlob(json, 'profile.json', 'application/json');
  });

  const deleteBtn = document.getElementById('deleteAccount');
  if (deleteBtn) deleteBtn.addEventListener('click', () => {
    if (!confirm('Delete local profile data?')) return;
    localStorage.removeItem('warezo_profile');
    loadProfileWithToast();
  });

  // Load profile data into form
  loadProfileWithToast();
}

/* ================================
   Profile Helpers
================================ */
function qs(sel) { return document.querySelector(sel); }
function val(id) { return document.getElementById(id).value.trim(); }
function checked(id) { return document.getElementById(id).checked; }

function getProfile() {
  try {
    const raw = localStorage.getItem('warezo_profile');
    return raw ? JSON.parse(raw) : {
      avatar: null,
      storeName: 'RetailCo',
      email: 'retail@example.com',
      phone: '01032238839',
      website: '',
      address: '',
      notifyOrders: true,
      notifyShipments: true,
      twoFactor: false
    };
  } catch { return {}; }
}

function saveProfile(profile) {
  localStorage.setItem('warezo_profile', JSON.stringify(profile));
}

function loadProfileWithToast() {
  loadProfile();
  showToast('Profile loaded.');
}

function loadProfile() {
  const p = getProfile();
  set('storeName', p.storeName);
  set('storeEmail', p.email);
  set('storePhone', p.phone);
  set('storeWebsite', p.website);
  set('storeAddress', p.address);

  setChecked('notifyOrders', p.notifyOrders);
  setChecked('notifyShipments', p.notifyShipments);
  setChecked('twoFactor', p.twoFactor);

  refreshProfileDisplay();
}

function set(id, value) { document.getElementById(id).value = value || ''; }
function setChecked(id, v) { document.getElementById(id).checked = !!v; }

function refreshProfileDisplay() {
  const p = getProfile();
  const defaultAvatar = "assets/img/default-avatar.png";
  qs('#profileAvatar').src = p.avatar || defaultAvatar;
  qs('#profileNameDisplay').textContent = p.storeName || "RetailCo";
  qs('#profileEmailDisplay').textContent = p.email || "retail@example.com";
}

/* ================================
   Password Hash
================================ */
async function hashPassword(password) {
  const data = new TextEncoder().encode(password + "warezo_salt");
  const hash = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2,'0')).join('');
}

/* ================================
   File Download
================================ */
function downloadBlob(content, name, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/* ================================
   Toast Notifications
================================ */
function showToast(msg) {
  const box = document.createElement('div');
  box.className = "position-fixed top-0 end-0 m-3 p-2 rounded text-white shadow";
  box.style.background = "#2563eb";
  box.style.zIndex = 2000;
  box.textContent = msg;
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 1600);
}

/* ================================
   Dynamic Page Loader
================================ */
function loadPage(page) {
  document.getElementById("content-area").innerHTML = "<div class='text-center py-5'>Loading...</div>";
  fetch(page)
    .then(res => res.text())
    .then(html => {
      document.getElementById("content-area").innerHTML = html;
    })
    .catch(() => {
      document.getElementById("content-area").innerHTML =
        "<div class='text-danger text-center py-5'>Failed to load page</div>";
    });
}
