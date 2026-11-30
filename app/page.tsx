'use client';

import { useState, useEffect, FormEvent } from 'react';

interface Expense {
  id: string;
  description: string;
  amount: number;
  category: 'Food' | 'Transport' | 'Other';
}

export default function Page() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<'Food' | 'Transport' | 'Other'>('Food');
  const [filter, setFilter] = useState<'All' | 'Food' | 'Transport' | 'Other'>('All');
  const [error, setError] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('forge_expenses');
    if (saved) {
      try {
        setExpenses(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('forge_expenses', JSON.stringify(expenses));
    }
  }, [expenses, isLoaded]);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    
    if (!description || description.trim() === '') {
      setError('Description is required');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Amount must be greater than zero');
      return;
    }

    setError(null);
    const newExpense: Expense = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
      description: description.trim(),
      amount: parsedAmount,
      category
    };

    setExpenses([newExpense, ...expenses]);
    setDescription('');
    setAmount('');
    setCategory('Food');
  };

  const handleDelete = (id: string) => {
    setExpenses(expenses.filter(item => item.id !== id));
  };

  const filteredExpenses = expenses.filter(item => {
    if (filter === 'All') return true;
    return item.category === filter;
  });

  const totalAmount = filteredExpenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <main className="app wide">
      <header className="app-header">
        <h1>Personal Expense Tracker</h1>
        <p className="subtitle">Keep track of your personal spending easily</p>
      </header>

      <div className="grid">
        <section className="card">
          <h2>Add Expense</h2>
          <form className="stack" onSubmit={handleAdd}>
            <div className="field">
              <label htmlFor="desc-input">Description</label>
              <input
                id="desc-input"
                data-testid="desc-input"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Groceries"
              />
            </div>

            <div className="field">
              <label htmlFor="amount-input">Amount</label>
              <input
                id="amount-input"
                data-testid="amount-input"
                type="number"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="field">
              <label htmlFor="category-select">Category</label>
              <select
                id="category-select"
                data-testid="category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
              >
                <option value="Food">Food</option>
                <option value="Transport">Transport</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {error && (
              <p className="error" data-testid="error-msg">
                {error}
              </p>
            )}

            <button id="add-btn" data-testid="add-btn" className="primary" type="submit">
              Add expense
            </button>
          </form>
        </section>

        <section className="card">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>Expenses</h2>
            <div className="field" style={{ margin: 0, flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
              <label htmlFor="filter-select" style={{ margin: 0 }}>Filter:</label>
              <select
                id="filter-select"
                data-testid="filter-select"
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
              >
                <option value="All">All</option>
                <option value="Food">Food</option>
                <option value="Transport">Transport</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="stats" style={{ marginBottom: '1rem' }}>
            <div className="stat">
              <span className="stat-label">Total</span>
              <span className="stat-value" data-testid="total-output">
                ${totalAmount.toFixed(2)}
              </span>
            </div>
            <div className="stat">
              <span className="stat-label">Count</span>
              <span className="stat-value" data-testid="count-output">
                {filteredExpenses.length}
              </span>
            </div>
          </div>

          {filteredExpenses.length === 0 ? (
            <p className="empty" data-testid="empty-msg">
              No expenses yet
            </p>
          ) : (
            <ul className="list" data-testid="expense-list">
              {filteredExpenses.map((item) => (
                <li key={item.id} className="list-item" data-testid="expense-item">
                  <div className="item-body">
                    <p className="item-title" data-testid="item-desc">
                      {item.description}
                    </p>
                    <p className="item-meta">
                      <span className="badge" data-testid="item-cat">
                        {item.category}
                      </span>
                      <span style={{ marginLeft: '0.5rem', fontWeight: 600 }} data-testid="item-amount">
                        ${item.amount.toFixed(2)}
                      </span>
                    </p>
                  </div>
                  <div className="actions">
                    <button
                      id="delete-btn"
                      className="danger"
                      data-testid="delete-btn"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
