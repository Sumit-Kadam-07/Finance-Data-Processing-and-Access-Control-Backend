const state = {
  token: localStorage.getItem('finance_token') || '',
  user: JSON.parse(localStorage.getItem('finance_user') || 'null'),
  activeAuthTab: 'login'
};

const elements = {
  loginTab: document.getElementById('loginTab'),
  registerTab: document.getElementById('registerTab'),
  loginForm: document.getElementById('loginForm'),
  registerForm: document.getElementById('registerForm'),
  recordForm: document.getElementById('recordForm'),
  filtersForm: document.getElementById('filtersForm'),
  authStatus: document.getElementById('authStatus'),
  currentUserCard: document.getElementById('currentUserCard'),
  createRecordPanel: document.getElementById('createRecordPanel'),
  recordsBody: document.getElementById('recordsBody'),
  paginationMeta: document.getElementById('paginationMeta'),
  totalIncome: document.getElementById('totalIncome'),
  totalExpenses: document.getElementById('totalExpenses'),
  netBalance: document.getElementById('netBalance'),
  categoryTotals: document.getElementById('categoryTotals'),
  recentTransactions: document.getElementById('recentTransactions'),
  toast: document.getElementById('toast'),
  logoutBtn: document.getElementById('logoutBtn'),
  loadRecordsBtn: document.getElementById('loadRecordsBtn'),
  refreshSummaryBtn: document.getElementById('refreshSummaryBtn')
};

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

function setAuthTab(tab) {
  state.activeAuthTab = tab;
  elements.loginTab.classList.toggle('active', tab === 'login');
  elements.registerTab.classList.toggle('active', tab === 'register');
  elements.loginForm.classList.toggle('hidden', tab !== 'login');
  elements.registerForm.classList.toggle('hidden', tab !== 'register');
}

function setSession(token, user) {
  state.token = token;
  state.user = user;

  if (token && user) {
    localStorage.setItem('finance_token', token);
    localStorage.setItem('finance_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('finance_token');
    localStorage.removeItem('finance_user');
  }

  renderSession();
}

function renderSession() {
  const user = state.user;
  const isLoggedIn = Boolean(state.token && user);
  elements.authStatus.textContent = isLoggedIn ? `Signed in as ${user.role}` : 'Signed out';
  elements.createRecordPanel.classList.toggle('hidden', !isLoggedIn || user.role !== 'admin');

  if (!isLoggedIn) {
    elements.currentUserCard.classList.add('hidden');
    elements.currentUserCard.innerHTML = '';
    resetSummary();
    resetRecords('No records loaded yet.');
    return;
  }

  elements.currentUserCard.classList.remove('hidden');
  elements.currentUserCard.innerHTML = `
    <strong>${escapeHtml(user.name)}</strong>
    <span>${escapeHtml(user.email)}</span>
    <span>Role: ${escapeHtml(user.role)} | Status: ${escapeHtml(user.status)}</span>
  `;
}

function showToast(message, isError = false) {
  elements.toast.textContent = message;
  elements.toast.classList.remove('hidden');
  elements.toast.style.background = isError ? '#7f1d1d' : '#1d1a16';
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => {
    elements.toast.classList.add('hidden');
  }, 3000);
}

async function apiFetch(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new Error(payload?.message || 'Something went wrong');
  }

  return payload;
}

function serializeForm(form) {
  const formData = new FormData(form);
  const values = Object.fromEntries(formData.entries());

  Object.keys(values).forEach((key) => {
    if (values[key] === '') {
      delete values[key];
    }
  });

  return values;
}

async function handleLogin(event) {
  event.preventDefault();
  const values = serializeForm(elements.loginForm);

  try {
    const response = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(values)
    });

    setSession(response.data.token, response.data.user);
    showToast('Login successful');
    await loadRecords();
    await loadSummary();
  } catch (error) {
    showToast(error.message, true);
  }
}

async function handleRegister(event) {
  event.preventDefault();
  const values = serializeForm(elements.registerForm);

  try {
    const response = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(values)
    });

    setSession(response.data.token, response.data.user);
    showToast('Account created successfully');
    setAuthTab('login');
    await loadRecords();
    await loadSummary();
  } catch (error) {
    showToast(error.message, true);
  }
}

async function handleCreateRecord(event) {
  event.preventDefault();
  const values = serializeForm(elements.recordForm);
  values.amount = Number(values.amount);

  try {
    await apiFetch('/api/records', {
      method: 'POST',
      body: JSON.stringify(values)
    });

    elements.recordForm.reset();
    showToast('Record created successfully');
    await loadRecords();
    await loadSummary();
  } catch (error) {
    showToast(error.message, true);
  }
}

function getFilterQuery() {
  const values = serializeForm(elements.filtersForm);
  const params = new URLSearchParams(values);
  return params.toString();
}

async function loadRecords() {
  if (!state.token) {
    resetRecords('Login to fetch records.');
    return;
  }

  try {
    const query = getFilterQuery();
    const path = query ? `/api/records?${query}` : '/api/records';
    const response = await apiFetch(path);
    renderRecords(response.data, response.pagination);
  } catch (error) {
    resetRecords(error.message);
    showToast(error.message, true);
  }
}

async function loadSummary() {
  if (!state.token) {
    resetSummary();
    return;
  }

  if (!['admin', 'analyst'].includes(state.user?.role)) {
    resetSummary('Summary is available for analyst and admin accounts.');
    return;
  }

  try {
    const query = getFilterQuery();
    const path = query ? `/api/dashboard/summary?${query}` : '/api/dashboard/summary';
    const response = await apiFetch(path);
    renderSummary(response.data);
  } catch (error) {
    resetSummary(error.message);
    showToast(error.message, true);
  }
}

function renderRecords(records, pagination) {
  if (!records.length) {
    resetRecords('No matching records found.');
    elements.paginationMeta.textContent = `0 records`;
    return;
  }

  elements.recordsBody.innerHTML = records
    .map((record) => {
      const creator = record.createdBy ? `${record.createdBy.name} (${record.createdBy.role})` : 'Unknown';

      return `
        <tr>
          <td>${formatDate(record.date)}</td>
          <td><span class="type-badge type-${record.type}">${escapeHtml(record.type)}</span></td>
          <td>${escapeHtml(record.category)}</td>
          <td>${currency.format(record.amount)}</td>
          <td>${escapeHtml(record.notes || '-')}</td>
          <td>${escapeHtml(creator)}</td>
        </tr>
      `;
    })
    .join('');

  elements.paginationMeta.textContent = `Page ${pagination.page} of ${pagination.totalPages} | ${pagination.total} total records`;
}

function renderSummary(summary) {
  elements.totalIncome.textContent = currency.format(summary.totalIncome || 0);
  elements.totalExpenses.textContent = currency.format(summary.totalExpenses || 0);
  elements.netBalance.textContent = currency.format(summary.netBalance || 0);

  renderDataList(
    elements.categoryTotals,
    (summary.categoryWiseTotals || []).slice(0, 6),
    (item) => `
      <div class="data-row">
        <div>
          <strong>${escapeHtml(item.category)}</strong>
          <span>${escapeHtml(item.type)}</span>
        </div>
        <strong>${currency.format(item.total)}</strong>
      </div>
    `,
    'No category totals found for these filters.'
  );

  renderDataList(
    elements.recentTransactions,
    summary.recentTransactions || [],
    (item) => `
      <div class="data-row">
        <div>
          <strong>${escapeHtml(item.category)}</strong>
          <span>${formatDate(item.date)} | ${escapeHtml(item.type)}</span>
        </div>
        <strong>${currency.format(item.amount)}</strong>
      </div>
    `,
    'No recent transactions found for these filters.'
  );
}

function renderDataList(container, items, renderer, emptyMessage) {
  if (!items.length) {
    container.className = 'data-list empty-state';
    container.textContent = emptyMessage;
    return;
  }

  container.className = 'data-list';
  container.innerHTML = items.map(renderer).join('');
}

function resetRecords(message) {
  elements.recordsBody.innerHTML = `<tr><td colspan="6" class="empty-cell">${escapeHtml(message)}</td></tr>`;
  elements.paginationMeta.textContent = message;
}

function resetSummary(message = 'Login as analyst or admin to load summary.') {
  elements.totalIncome.textContent = currency.format(0);
  elements.totalExpenses.textContent = currency.format(0);
  elements.netBalance.textContent = currency.format(0);
  elements.categoryTotals.className = 'data-list empty-state';
  elements.categoryTotals.textContent = message;
  elements.recentTransactions.className = 'data-list empty-state';
  elements.recentTransactions.textContent = 'No data loaded yet.';
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function handleLogout() {
  setSession('', null);
  showToast('Logged out');
}

elements.loginTab.addEventListener('click', () => setAuthTab('login'));
elements.registerTab.addEventListener('click', () => setAuthTab('register'));
elements.loginForm.addEventListener('submit', handleLogin);
elements.registerForm.addEventListener('submit', handleRegister);
elements.recordForm.addEventListener('submit', handleCreateRecord);
elements.logoutBtn.addEventListener('click', handleLogout);
elements.loadRecordsBtn.addEventListener('click', async () => {
  await loadRecords();
  await loadSummary();
});
elements.refreshSummaryBtn.addEventListener('click', loadSummary);

renderSession();

if (state.token && state.user) {
  loadRecords();
  loadSummary();
}
