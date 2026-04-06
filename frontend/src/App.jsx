import { useEffect, useState } from 'react';

const storageKeys = {
  token: 'finance_token',
  user: 'finance_user'
};

const initialFilters = {
  type: '',
  category: '',
  search: '',
  startDate: '',
  endDate: '',
  limit: '10'
};

const initialRecordForm = {
  amount: '',
  type: 'income',
  category: '',
  date: '',
  notes: ''
};

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

function App() {
  const [activeTab, setActiveTab] = useState('login');
  const [token, setToken] = useState(() => localStorage.getItem(storageKeys.token) || '');
  const [user, setUser] = useState(() => {
    const rawUser = localStorage.getItem(storageKeys.user);
    return rawUser ? JSON.parse(rawUser) : null;
  });
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '', role: 'viewer' });
  const [recordForm, setRecordForm] = useState(initialRecordForm);
  const [filters, setFilters] = useState(initialFilters);
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [recordsMessage, setRecordsMessage] = useState('Login to fetch records.');
  const [summaryMessage, setSummaryMessage] = useState('Login as analyst or admin to load summary.');
  const [loading, setLoading] = useState({ auth: false, records: false, summary: false, create: false });

  useEffect(() => {
    if (token && user) {
      void fetchRecords();
      void fetchSummary();
    }
  }, []);

  async function apiFetch(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(path, { ...options, headers });
    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json') ? await response.json() : null;

    if (!response.ok) {
      throw new Error(payload?.message || 'Request failed');
    }

    return payload;
  }

  function updateSession(nextToken, nextUser) {
    setToken(nextToken);
    setUser(nextUser);

    if (nextToken && nextUser) {
      localStorage.setItem(storageKeys.token, nextToken);
      localStorage.setItem(storageKeys.user, JSON.stringify(nextUser));
      return;
    }

    localStorage.removeItem(storageKeys.token);
    localStorage.removeItem(storageKeys.user);
    setRecords([]);
    setSummary(null);
    setPagination(null);
    setRecordsMessage('Login to fetch records.');
    setSummaryMessage('Login as analyst or admin to load summary.');
  }

  function updateStatus(type, message) {
    setStatus({ type, message });

    if (message) {
      window.clearTimeout(updateStatus.timeoutId);
      updateStatus.timeoutId = window.setTimeout(() => {
        setStatus({ type: 'idle', message: '' });
      }, 3500);
    }
  }

  function buildQuery() {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    return params.toString();
  }

  async function fetchRecords() {
    if (!token) {
      setRecords([]);
      setPagination(null);
      setRecordsMessage('Login to fetch records.');
      return;
    }

    setLoading((current) => ({ ...current, records: true }));

    try {
      const query = buildQuery();
      const payload = await apiFetch(query ? `/api/records?${query}` : '/api/records');
      setRecords(payload.data);
      setPagination(payload.pagination);
      setRecordsMessage(payload.data.length ? '' : 'No matching records found.');
    } catch (error) {
      setRecords([]);
      setPagination(null);
      setRecordsMessage(error.message);
      updateStatus('error', error.message);
    } finally {
      setLoading((current) => ({ ...current, records: false }));
    }
  }

  async function fetchSummary() {
    if (!token) {
      setSummary(null);
      setSummaryMessage('Login as analyst or admin to load summary.');
      return;
    }

    if (!['admin', 'analyst'].includes(user?.role)) {
      setSummary(null);
      setSummaryMessage('Summary is available for analyst and admin accounts.');
      return;
    }

    setLoading((current) => ({ ...current, summary: true }));

    try {
      const query = buildQuery();
      const payload = await apiFetch(query ? `/api/dashboard/summary?${query}` : '/api/dashboard/summary');
      setSummary(payload.data);
      setSummaryMessage('');
    } catch (error) {
      setSummary(null);
      setSummaryMessage(error.message);
      updateStatus('error', error.message);
    } finally {
      setLoading((current) => ({ ...current, summary: false }));
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    setLoading((current) => ({ ...current, auth: true }));

    try {
      const payload = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginForm)
      });

      updateSession(payload.data.token, payload.data.user);
      updateStatus('success', 'Login successful');
      await fetchRecords();
      await fetchSummary();
    } catch (error) {
      updateStatus('error', error.message);
    } finally {
      setLoading((current) => ({ ...current, auth: false }));
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    setLoading((current) => ({ ...current, auth: true }));

    try {
      const payload = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(registerForm)
      });

      updateSession(payload.data.token, payload.data.user);
      setActiveTab('login');
      updateStatus('success', 'Account created successfully');
      await fetchRecords();
      await fetchSummary();
    } catch (error) {
      updateStatus('error', error.message);
    } finally {
      setLoading((current) => ({ ...current, auth: false }));
    }
  }

  async function handleCreateRecord(event) {
    event.preventDefault();
    setLoading((current) => ({ ...current, create: true }));

    try {
      await apiFetch('/api/records', {
        method: 'POST',
        body: JSON.stringify({
          ...recordForm,
          amount: Number(recordForm.amount)
        })
      });

      setRecordForm(initialRecordForm);
      updateStatus('success', 'Record created successfully');
      await fetchRecords();
      await fetchSummary();
    } catch (error) {
      updateStatus('error', error.message);
    } finally {
      setLoading((current) => ({ ...current, create: false }));
    }
  }

  function formatDate(dateValue) {
    return new Date(dateValue).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  const handleFilterRun = async () => {
    await fetchRecords();
    await fetchSummary();
  };

  return (
    <div className="page-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Finance data platform</p>
          <h1>React dashboard for your finance API</h1>
          <p className="hero-copy">
            Authenticate, inspect record data, apply backend filters, review summary analytics, and create
            new transactions from one connected interface.
          </p>
        </div>

        <div className="hero-actions">
          <a href="/api/docs" target="_blank" rel="noreferrer">Open API docs</a>
          <button className="ghost-button" type="button" onClick={() => void fetchSummary()}>
            {loading.summary ? 'Refreshing...' : 'Refresh summary'}
          </button>
          <button
            className="ghost-button"
            type="button"
            onClick={() => {
              updateSession('', null);
              updateStatus('success', 'Logged out');
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Access</p>
              <h2>Authentication</h2>
            </div>
            <span className="status-pill">{user ? `Signed in as ${user.role}` : 'Signed out'}</span>
          </div>

          <div className="tab-row">
            <button className={`tab-button ${activeTab === 'login' ? 'active' : ''}`} type="button" onClick={() => setActiveTab('login')}>Login</button>
            <button className={`tab-button ${activeTab === 'register' ? 'active' : ''}`} type="button" onClick={() => setActiveTab('register')}>Register</button>
          </div>

          {activeTab === 'login' ? (
            <form className="stack" onSubmit={handleLogin}>
              <label>
                <span>Email</span>
                <input value={loginForm.email} onChange={(event) => setLoginForm((current) => ({ ...current, email: event.target.value }))} type="email" placeholder="alice@example.com" required />
              </label>
              <label>
                <span>Password</span>
                <input value={loginForm.password} onChange={(event) => setLoginForm((current) => ({ ...current, password: event.target.value }))} type="password" placeholder="Enter password" required />
              </label>
              <button className="primary-button" type="submit" disabled={loading.auth}>{loading.auth ? 'Signing in...' : 'Login'}</button>
            </form>
          ) : (
            <form className="stack" onSubmit={handleRegister}>
              <label>
                <span>Name</span>
                <input value={registerForm.name} onChange={(event) => setRegisterForm((current) => ({ ...current, name: event.target.value }))} type="text" placeholder="Alice Smith" required />
              </label>
              <label>
                <span>Email</span>
                <input value={registerForm.email} onChange={(event) => setRegisterForm((current) => ({ ...current, email: event.target.value }))} type="email" placeholder="alice@example.com" required />
              </label>
              <label>
                <span>Password</span>
                <input value={registerForm.password} onChange={(event) => setRegisterForm((current) => ({ ...current, password: event.target.value }))} type="password" placeholder="Minimum 6 characters" required />
              </label>
              <label>
                <span>Role</span>
                <select value={registerForm.role} onChange={(event) => setRegisterForm((current) => ({ ...current, role: event.target.value }))}>
                  <option value="viewer">viewer</option>
                  <option value="analyst">analyst</option>
                  <option value="admin">admin</option>
                </select>
              </label>
              <button className="primary-button" type="submit" disabled={loading.auth}>{loading.auth ? 'Creating...' : 'Create account'}</button>
            </form>
          )}

          {user ? (
            <div className="user-card">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
              <span>Role: {user.role} | Status: {user.status}</span>
            </div>
          ) : null}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Overview</p>
              <h2>Summary</h2>
            </div>
            <button className="ghost-button" type="button" onClick={() => void fetchSummary()}>{loading.summary ? 'Loading...' : 'Load summary'}</button>
          </div>

          <div className="summary-grid">
            <article className="metric-card"><span>Total income</span><strong>{currency.format(summary?.totalIncome || 0)}</strong></article>
            <article className="metric-card"><span>Total expenses</span><strong>{currency.format(summary?.totalExpenses || 0)}</strong></article>
            <article className="metric-card"><span>Net balance</span><strong>{currency.format(summary?.netBalance || 0)}</strong></article>
          </div>

          <div className="list-block">
            <div>
              <h3>Top categories</h3>
              <p>Grouped totals from the backend summary endpoint.</p>
            </div>
            {summary?.categoryWiseTotals?.length ? (
              <div className="data-list">
                {summary.categoryWiseTotals.slice(0, 6).map((item) => (
                  <div className="data-row" key={`${item.type}-${item.category}`}>
                    <div>
                      <strong>{item.category}</strong>
                      <span>{item.type}</span>
                    </div>
                    <strong>{currency.format(item.total)}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="data-list empty-state">{summaryMessage}</div>
            )}
          </div>

          <div className="list-block">
            <div>
              <h3>Recent transactions</h3>
              <p>Most recent transactions returned by the analytics API.</p>
            </div>
            {summary?.recentTransactions?.length ? (
              <div className="data-list">
                {summary.recentTransactions.map((item) => (
                  <div className="data-row" key={item._id}>
                    <div>
                      <strong>{item.category}</strong>
                      <span>{formatDate(item.date)} | {item.type}</span>
                    </div>
                    <strong>{currency.format(item.amount)}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="data-list empty-state">{summaryMessage || 'No recent transactions available.'}</div>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Search</p>
              <h2>Record Filters</h2>
            </div>
            <button className="ghost-button" type="button" onClick={() => void handleFilterRun()}>{loading.records ? 'Loading...' : 'Apply filters'}</button>
          </div>

          <form className="filter-grid" onSubmit={(event) => { event.preventDefault(); void handleFilterRun(); }}>
            <label>
              <span>Type</span>
              <select value={filters.type} onChange={(event) => setFilters((current) => ({ ...current, type: event.target.value }))}>
                <option value="">All</option>
                <option value="income">income</option>
                <option value="expense">expense</option>
              </select>
            </label>
            <label>
              <span>Category</span>
              <input value={filters.category} onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value }))} type="text" placeholder="salary" />
            </label>
            <label>
              <span>Search</span>
              <input value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} type="text" placeholder="notes or category" />
            </label>
            <label>
              <span>Start date</span>
              <input value={filters.startDate} onChange={(event) => setFilters((current) => ({ ...current, startDate: event.target.value }))} type="date" />
            </label>
            <label>
              <span>End date</span>
              <input value={filters.endDate} onChange={(event) => setFilters((current) => ({ ...current, endDate: event.target.value }))} type="date" />
            </label>
            <label>
              <span>Limit</span>
              <input value={filters.limit} onChange={(event) => setFilters((current) => ({ ...current, limit: event.target.value }))} type="number" min="1" max="100" />
            </label>
          </form>
        </section>

        {user?.role === 'admin' ? (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="panel-kicker">Admin</p>
                <h2>Create Record</h2>
              </div>
            </div>

            <form className="filter-grid" onSubmit={handleCreateRecord}>
              <label>
                <span>Amount</span>
                <input value={recordForm.amount} onChange={(event) => setRecordForm((current) => ({ ...current, amount: event.target.value }))} type="number" min="0.01" step="0.01" required />
              </label>
              <label>
                <span>Type</span>
                <select value={recordForm.type} onChange={(event) => setRecordForm((current) => ({ ...current, type: event.target.value }))}>
                  <option value="income">income</option>
                  <option value="expense">expense</option>
                </select>
              </label>
              <label>
                <span>Category</span>
                <input value={recordForm.category} onChange={(event) => setRecordForm((current) => ({ ...current, category: event.target.value }))} type="text" required />
              </label>
              <label>
                <span>Date</span>
                <input value={recordForm.date} onChange={(event) => setRecordForm((current) => ({ ...current, date: event.target.value }))} type="date" required />
              </label>
              <label className="full-width">
                <span>Notes</span>
                <textarea value={recordForm.notes} onChange={(event) => setRecordForm((current) => ({ ...current, notes: event.target.value }))} rows="3" placeholder="Optional note" />
              </label>
              <button className="primary-button full-width" type="submit" disabled={loading.create}>{loading.create ? 'Creating record...' : 'Create financial record'}</button>
            </form>
          </section>
        ) : null}

        <section className="panel full-span">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Records</p>
              <h2>Transactions</h2>
            </div>
            <div className="meta-text">
              {pagination ? `Page ${pagination.page} of ${pagination.totalPages} | ${pagination.total} total records` : recordsMessage}
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Notes</th>
                  <th>Created by</th>
                </tr>
              </thead>
              <tbody>
                {records.length ? (
                  records.map((record) => (
                    <tr key={record._id}>
                      <td>{formatDate(record.date)}</td>
                      <td><span className={`type-badge type-${record.type}`}>{record.type}</span></td>
                      <td>{record.category}</td>
                      <td>{currency.format(record.amount)}</td>
                      <td>{record.notes || '-'}</td>
                      <td>{record.createdBy ? `${record.createdBy.name} (${record.createdBy.role})` : 'Unknown'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="empty-cell">{loading.records ? 'Loading records...' : recordsMessage}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {status.message ? <div className={`toast ${status.type === 'error' ? 'toast-error' : ''}`}>{status.message}</div> : null}
    </div>
  );
}

export default App;
