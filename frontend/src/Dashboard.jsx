import { useEffect, useState } from 'react';
import api from './api.js';

const CATEGORIES = ['Food', 'Travel', 'Bills', 'Shopping', 'Other'];
const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = { title: '', amount: '', category: 'Food', date: today() };
const rupees = (n) => '₹' + Number(n).toLocaleString('en-IN');

export default function Dashboard({ user, onLogout }) {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState([]);
  const [filter, setFilter] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [list, sum] = await Promise.all([
        api.get('/expenses', { params: filter ? { category: filter } : {} }),
        api.get('/expenses/summary'),
      ]);
      setExpenses(list.data);
      setSummary(sum.data);
    } catch (err) {
      if (err.response?.status === 401) onLogout(); // token expired
      else setError('Could not load expenses.');
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const body = { ...form, amount: Number(form.amount) };
      if (editingId) await api.put(`/expenses/${editingId}`, body);
      else await api.post('/expenses', body);
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.msg || 'Could not save the expense.');
    }
  };

  const startEdit = (x) => {
    setEditingId(x._id);
    setForm({ title: x.title, amount: x.amount, category: x.category, date: x.date.slice(0, 10) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    await api.delete(`/expenses/${id}`);
    load();
  };

  const grandTotal = summary.reduce((s, c) => s + c.total, 0);

  return (
    <div className="page">
      <header>
        <h1>Hi, {user.name}</h1>
        <button className="ghost" onClick={onLogout}>Log out</button>
      </header>

      <section className="total">
        <p className="muted">Total spent</p>
        <p className="big">{rupees(grandTotal)}</p>
        <ul className="breakdown">
          {summary.map((c) => (
            <li key={c._id}>
              <span>{c._id}</span>
              <strong>{rupees(c.total)}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{editingId ? 'Edit expense' : 'Add an expense'}</h2>
        <form className="row" onSubmit={submit}>
          <input name="title" placeholder="What was it for?" value={form.title} onChange={change} required />
          <input name="amount" type="number" min="0" placeholder="Amount" value={form.amount} onChange={change} required />
          <select name="category" value={form.category} onChange={change}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input name="date" type="date" value={form.date} onChange={change} required />
          <button type="submit">{editingId ? 'Save changes' : 'Add expense'}</button>
          {editingId && (
            <button type="button" className="ghost" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
              Cancel
            </button>
          )}
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      <section>
        <div className="list-head">
          <h2>Your expenses</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        {expenses.length === 0 ? (
          <p className="muted">No expenses yet. Add your first one above.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Date</th><th>Title</th><th>Category</th><th className="num">Amount</th><th></th></tr>
            </thead>
            <tbody>
              {expenses.map((x) => (
                <tr key={x._id}>
                  <td>{new Date(x.date).toLocaleDateString('en-IN')}</td>
                  <td>{x.title}</td>
                  <td>{x.category}</td>
                  <td className="num">{rupees(x.amount)}</td>
                  <td className="actions">
                    <button className="ghost" onClick={() => startEdit(x)}>Edit</button>
                    <button className="ghost danger" onClick={() => remove(x._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
