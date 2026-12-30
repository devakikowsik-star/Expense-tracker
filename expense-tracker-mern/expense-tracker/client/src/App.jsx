import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const CATEGORIES = ['Food', 'Travel', 'Books', 'Other'];
const today = () => new Date().toISOString().slice(0, 10);
const EMPTY = { amount: '', category: 'Food', date: today() };

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [creds, setCreds] = useState({ email: '', password: '' });
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [month, setMonth] = useState(today().slice(0, 7));
  const [error, setError] = useState('');

  async function call(path, method = 'GET', body) {
    setError('');
    try {
      const res = await fetch(API + path, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: body && JSON.stringify(body),
      });
      const data = await res.json();
      if (res.status === 401) logout();
      if (!res.ok) throw new Error(data.error);
      return data;
    } catch (e) {
      setError(e.message);
    }
  }

  const load = async () => setItems((await call('/expenses')) || []);
  useEffect(() => { if (token) load(); }, [token]);

  async function signIn(path) {
    const data = await call(path, 'POST', creds);
    if (data) { localStorage.setItem('token', data.token); setToken(data.token); }
  }

  function logout() {
    localStorage.removeItem('token');
    setToken(null);
    setItems([]);
  }

  async function save(e) {
    e.preventDefault();
    if (await call('/expenses', 'POST', form)) { setForm(EMPTY); load(); }
  }

  if (!token) return (
    <main>
      <h1>Expense Tracker</h1>
      <form onSubmit={(e) => { e.preventDefault(); signIn('/login'); }}>
        <input type="email" placeholder="Email" required value={creds.email}
          onChange={(e) => setCreds({ ...creds, email: e.target.value })} />
        <input type="password" placeholder="Password" required value={creds.password}
          onChange={(e) => setCreds({ ...creds, password: e.target.value })} />
        <button>Log in</button>
        <button type="button" onClick={() => signIn('/register')}>Create account</button>
      </form>
      <p role="alert">{error}</p>
    </main>
  );

  const shown = items.filter((x) => x.date.startsWith(month));
  const total = shown.reduce((sum, x) => sum + x.amount, 0);

  return (
    <main>
      <h1>My expenses</h1>
      <button onClick={logout}>Log out</button>
      <form onSubmit={save}>
        <input type="number" min="1" placeholder="Amount" required value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        <button>Add expense</button>
      </form>
      <p role="alert">{error}</p>
      <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
      <h2>Total: ₹{total}</h2>
      <p>{CATEGORIES.map((c) => `${c}: ₹${shown.filter((x) => x.category === c).reduce((s, x) => s + x.amount, 0)}`).join(', ')}</p>
      <ul>
        {shown.map((x) => (
          <li key={x._id}>
            <span>{x.date}, {x.category}, ₹{x.amount}</span>
            <button onClick={async () => { await call(`/expenses/${x._id}`, 'DELETE'); load(); }}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
