import { TransactionProvider } from './context/TransactionContext'
import { act, useState } from 'react'
import './App.css'
import Transactions from './pages/Transactions'
import Dashboard from './pages/Dashboard' 
import Budgets from './pages/Budgets'
import SavingsGoals from './pages/SavingsGoals'
import Insights from './pages/Insights'
import CanIAfford from './pages/CanIAfford'
import Settings from './pages/Settings'

const navItems = ['Dashboard', 'Transactions', 'Budgets', 'Savings Goals', 'Insights', 'Can I Afford This?', 'Settings' ]

function App() {
  const [activeNav, setActiveNav] = useState('Dashboard')

  return (
    <TransactionProvider>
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
                {['▦', '↔', '◷', '◎', '⌁', '✓', '⚙'][index]}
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

        {activeNav === 'Dashboard' ? (
  <Dashboard />
) : activeNav === 'Transactions' ? (
  <Transactions />
) : activeNav === 'Budgets' ? (
  <Budgets />
) : activeNav === 'Savings Goals' ? (
  <SavingsGoals />
) : activeNav === 'Insights' ? (
  <Insights />
) : activeNav === 'Can I Afford This?' ? (
  <CanIAfford />
) : activeNav === 'Settings' ? (
  <Settings />
) : (
  <section className="welcome-section">
    <div>
      <h2>Your money, your direction.</h2>
      <p>{activeNav} is coming soon.</p>
    </div>
    <span className="date-label">November 2026</span>
  </section>
)}

      </main>
    </div>
    </TransactionProvider>
  )
}

export default App
