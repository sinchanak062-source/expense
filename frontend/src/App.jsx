import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/expenses';
const CATEGORIES = ['Food', 'Bills', 'Entertainment', 'Other'];
const EMPTY_FORM = { title: '', amount: '', category: 'Food', date: '' };

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchExpenses = useCallback(async () => {
    try {
      setError('');
      const res = await axios.get(API_URL);
      setExpenses(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load expenses. Check that the backend and database are running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const filtered = useMemo(
    () => filter === 'All' ? expenses : expenses.filter(item => item.category === filter),
    [expenses, filter]
  );
  const totalAmount = filtered.reduce((sum, item) => sum + Number(item.amount), 0);

  const updateForm = (field, value) => setForm(current => ({ ...current, [field]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim() || form.amount === '' || !Number.isFinite(amount) || amount < 0) {
      setError('Enter a title and a valid amount of zero or more.');
      return;
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      amount,
      date: form.date || new Date().toISOString().split('T')[0]
    };

    try {
      setSaving(true);
      setError('');
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload);
      } else {
        await axios.post(API_URL, payload);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await fetchExpenses();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save this expense.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      amount: String(item.amount),
      category: item.category,
      date: item.date ? new Date(item.date).toISOString().split('T')[0] : ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense? This cannot be undone.')) return;
    try {
      setError('');
      await axios.delete(`${API_URL}/${id}`);
      if (editingId === id) cancelEdit();
      await fetchExpenses();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not delete this expense.');
    }
  };

  const currency = (amount) => new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD'
  }).format(amount);

  return (
    <main className="page-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">PERSONAL FINANCE</p>
          <h1>Expense &amp; Subscription Tracker</h1>
          <p className="subtitle">A clear view of where your money goes.</p>
        </div>
        <div className="hero-mark" aria-hidden="true">↗</div>
      </header>

      <section className="summary-card" aria-live="polite">
        <div>
          <p className="summary-label">TOTAL SPENDING · {filter.toUpperCase()}</p>
          <p className="total">{currency(totalAmount)}</p>
          <p className="summary-note">{filtered.length} {filtered.length === 1 ? 'transaction' : 'transactions'} shown</p>
        </div>
        <div className="summary-icon" aria-hidden="true">$</div>
      </section>

      {error && <div className="alert" role="alert">{error}</div>}

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">TRANSACTION DETAILS</p>
            <h2>{editingId ? 'Edit expense' : 'Add an expense'}</h2>
          </div>
        </div>
        <form className="expense-form" onSubmit={handleSubmit}>
          <label className="field field-wide">
            <span>Title</span>
            <input
              value={form.title}
              onChange={e => updateForm('title', e.target.value)}
              placeholder="e.g. Groceries, Netflix"
              maxLength="100"
              required
            />
          </label>
          <label className="field">
            <span>Amount</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={e => updateForm('amount', e.target.value)}
              placeholder="0.00"
              required
            />
          </label>
          <label className="field">
            <span>Category</span>
            <select value={form.category} onChange={e => updateForm('category', e.target.value)}>
              {CATEGORIES.map(category => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Date</span>
            <input type="date" value={form.date} onChange={e => updateForm('date', e.target.value)} />
          </label>
          <div className="form-actions">
            <button className="primary-button" type="submit" disabled={saving}>
              {saving ? 'Saving…' : editingId ? 'Update expense' : 'Add expense'}
            </button>
            {editingId && <button className="secondary-button" type="button" onClick={cancelEdit}>Cancel</button>}
          </div>
        </form>
      </section>

      <section className="transactions-section">
        <div className="list-heading">
          <div>
            <p className="eyebrow">YOUR ACTIVITY</p>
            <h2>Transactions</h2>
          </div>
          <label className="filter-control">
            <span>Category</span>
            <select value={filter} onChange={e => setFilter(e.target.value)}>
              <option>All</option>
              {CATEGORIES.map(category => <option key={category}>{category}</option>)}
            </select>
          </label>
        </div>

        {loading ? (
          <div className="empty-state">Loading transactions…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">＋</div>
            <h3>No transactions found</h3>
            <p>{filter === 'All' ? 'Add your first expense using the form above.' : `There are no ${filter.toLowerCase()} expenses yet.`}</p>
          </div>
        ) : (
          <div className="transaction-list">
            {filtered.map(item => (
              <article className="transaction" key={item._id}>
                <div className={`category-icon category-${item.category.toLowerCase()}`}>
                  {item.category === 'Food' ? '🍽' : item.category === 'Bills' ? '⌂' : item.category === 'Entertainment' ? '♫' : '◇'}
                </div>
                <div className="transaction-info">
                  <h3>{item.title}</h3>
                  <div className="transaction-meta">
                    <span className={`category-pill pill-${item.category.toLowerCase()}`}>{item.category}</span>
                    <span>{new Date(item.date).toLocaleDateString()}</span>
                  </div>
                </div>
                <strong className="transaction-amount">{currency(Number(item.amount))}</strong>
                <div className="transaction-actions">
                  <button type="button" className="text-button" onClick={() => handleEdit(item)}>Edit</button>
                  <button type="button" className="text-button danger-text" onClick={() => handleDelete(item._id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <footer>Built with MongoDB · Express · React · Node.js</footer>
    </main>
  );
}
