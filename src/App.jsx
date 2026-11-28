
import { useState } from 'react'
import './App.css'

const transactions = [
  { id: 1, name: 'Lunch at college', category: 'Food', date: 'Today, 1:20 PM', amount: -120, icon: '🍔' },
  { id: 2, name: 'Metro recharge', category: 'Travel', date: 'Today, 10:15 AM', amount: -200, icon: '🚇' },
  { id: 3, name: 'Monthly pocket money', category: 'Income', date: 'Yesterday', amount: 2500, icon: '💰' },
  { id: 4, name: 'Stationery', category: 'Education', date: 'Yesterday', amount: -85, icon: '📚' },
]

const spending = [
  { name: 'Food', amount: 2400, color: '#52796f' },
  { name: 'Travel', amount: 1200, color: '#84a98c' },
  { name: 'Shopping', amount: 900, color: '#cad2c5' },
  { name: 'Other', amount: 700, color: '#e6b566' },
]

const navItems = ['Dashboard', 'Transactions', 'Budgets', 'Savings Goals', 'Insights']

function App() {
  const [activeNav, setActiveNav] = useState('Dashboard')

  const totalSpent = spending.reduce((total, item) => total + item.amount, 0)
  const budget = 7000
  const balance = 12500

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">P</div>
          <span>PaisaPath</span>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="navigation">
          {navItems.map((item, index) => (
            <button
              key={item}
              className={`nav-item ${activeNav === item ? 'active' : ''}`}
              onClick={() => setActiveNav(item)}
            >
              <span className="nav-symbol">
                {['▦', '↔', '◷', '◎', '⌁'][index]}
              </span>
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="demo-tag">DEMO ACCOUNT</div>
          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>Student User</strong>
              <span>College account</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">STUDENT FINANCE</p>
            <h1>{activeNav}</h1>
          </div>
          <div className="topbar-right">
            <span className="demo-label">Sample data</span>
            <div className="top-avatar">S</div>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <h2>Your money, your direction.</h2>
            <p>A clearer picture of your finances starts here.</p>
          </div>
          <span className="date-label">November 2026</span>
        </section>

        <section className="summary-grid">
          <article className="summary-card balance-card">
            <div className="card-heading">
              <span>Available balance</span>
              <span className="card-icon">₹</span>
            </div>
            <h2>₹{balance.toLocaleString('en-IN')}</h2>
            <p className="positive-text">Your current demo balance</p>
          </article>

          <article className="summary-card">
            <div className="card-heading">
              <span>Spent this month</span>
              <span className="card-icon">↗</span>
            </div>
            <h2>₹{totalSpent.toLocaleString('en-IN')}</h2>
            <p>Across {spending.length} spending categories</p>
          </article>

          <article className="summary-card">
            <div className="card-heading">
              <span>Monthly budget</span>
              <span className="card-icon">◷</span>
            </div>
            <h2>₹{budget.toLocaleString('en-IN')}</h2>
            <p>₹{(budget - totalSpent).toLocaleString('en-IN')} remaining</p>
          </article>
        </section>

        <section className="content-grid">
          <article className="panel budget-panel">
            <div className="panel-heading">
              <div>
                <h3>Monthly budget</h3>
                <p>Your spending against your planned limit</p>
              </div>
              <span className="subtle-badge">This month</span>
            </div>

            <div className="budget-numbers">
              <strong>₹{totalSpent.toLocaleString('en-IN')}</strong>
              <span>of ₹{budget.toLocaleString('en-IN')}</span>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${Math.min((totalSpent / budget) * 100, 100)}%` }}
              />
            </div>
            <p className="progress-caption">
              {Math.round((totalSpent / budget) * 100)}% of your monthly budget used
            </p>

            <div className="category-list">
              {spending.map((item) => (
                <div className="category-row" key={item.name}>
                  <div className="category-name">
                    <span className="category-dot" style={{ background: item.color }} />
                    {item.name}
                  </div>
                  <strong>₹{item.amount.toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>
          </article>

          <article className="panel transactions-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent transactions</h3>
                <p>Your latest money movements</p>
              </div>
              <button className="text-button" onClick={() => setActiveNav('Transactions')}>
                View all →
              </button>
            </div>

            <div className="transaction-list">
              {transactions.map((transaction) => (
                <div className="transaction-row" key={transaction.id}>
                  <div className="transaction-icon">{transaction.icon}</div>
                  <div className="transaction-details">
                    <strong>{transaction.name}</strong>
                    <span>{transaction.category} · {transaction.date}</span>
                  </div>
                  <strong className={transaction.amount > 0 ? 'income' : 'expense'}>
                    {transaction.amount > 0 ? '+' : '-'}₹
                    {Math.abs(transaction.amount).toLocaleString('en-IN')}
                  </strong>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="afford-card">
          <div className="afford-icon">₹?</div>
          <div className="afford-copy">
            <h3>Can I afford this?</h3>
            <p>Thinking about a purchase? Check how it fits into your available budget.</p>
          </div>
          <button className="afford-button" onClick={() => setActiveNav('Insights')}>
            Explore insights →
          </button>
        </section>

        <footer className="footer">
          <span>© 2026 PaisaPath</span>
          <span>Built for smarter student money management.</span>
        </footer>
      </main>
    </div>
  )
}

export default App
