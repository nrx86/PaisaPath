
import { useEffect, useState } from 'react'
import { TransactionProvider } from './context/TransactionContext'
import './App.css'

import Transactions from './pages/Transactions'
import Dashboard from './pages/Dashboard'
import Budgets from './pages/Budgets'
import SavingsGoals from './pages/SavingsGoals'
import Insights from './pages/Insights'
import CanIAfford from './pages/CanIAfford'
import Settings from './pages/Settings'

import paisapathLogo from './assets/paisapath-logo.png'

const navItems = [
  { name: 'Dashboard', symbol: '⌂', section: 'OVERVIEW' },
  { name: 'Transactions', symbol: '↔', section: 'MANAGE MONEY' },
  { name: 'Budgets', symbol: '▤', section: 'MANAGE MONEY' },
  { name: 'Savings Goals', symbol: '◎', section: 'MANAGE MONEY' },
  { name: 'Insights', symbol: '⌁', section: 'ANALYSIS' },
  { name: 'Can I Afford This?', symbol: '₹', section: 'ANALYSIS' },
  { name: 'Settings', symbol: '⚙', section: 'PREFERENCES' },
]

const pageDescriptions = {
  Dashboard: 'A clear picture of where your money stands.',
  Transactions: 'Every rupee in and out, in one place.',
  Budgets: 'Give your spending a plan and keep it on track.',
  'Savings Goals': 'Small steps today. Bigger goals tomorrow.',
  Insights: 'Understand your habits, not just your numbers.',
  'Can I Afford This?': 'Think it through before you spend.',
  Settings: 'Manage your account preferences.',
}

function App() {
  const [activeNav, setActiveNav] = useState('Dashboard')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('paisapath_theme')
    const initialTheme = savedTheme === 'dark' ? 'dark' : 'light'

    document.documentElement.setAttribute('data-theme', initialTheme)

    return initialTheme
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('paisapath_theme', theme)
  }, [theme])

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false)
      }
    }

    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === 'light' ? 'dark' : 'light'
    )
  }

  const handleNavigation = (pageName) => {
    setActiveNav(pageName)
    setIsMobileMenuOpen(false)
  }

  const renderPage = () => {
    switch (activeNav) {
      case 'Dashboard':
        return <Dashboard />
      case 'Transactions':
        return <Transactions />
      case 'Budgets':
        return <Budgets />
      case 'Savings Goals':
        return <SavingsGoals />
      case 'Insights':
        return <Insights />
      case 'Can I Afford This?':
        return <CanIAfford />
      case 'Settings':
        return <Settings />
      default:
        return <Dashboard />
    }
  }

  return (
    <TransactionProvider>
      <div className="app-shell">

        {isMobileMenuOpen && (
          <button
            type="button"
            className="mobile-menu-backdrop"
            aria-label="Close navigation menu"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        <aside
          id="main-navigation"
          className={`sidebar ${isMobileMenuOpen ? 'mobile-open' : ''}`}
        >
          <div className="brand">
            <img
              src={paisapathLogo}
              alt="PaisaPath"
              className="brand-logo"
            />
          </div>

          <div className="sidebar-divider" />

          <nav className="navigation">
            {['OVERVIEW', 'MANAGE MONEY', 'ANALYSIS', 'PREFERENCES'].map(
              (section) => {
                const sectionItems = navItems.filter(
                  (item) => item.section === section
                )

                if (sectionItems.length === 0) return null

                return (
                  <div className="nav-group" key={section}>
                    <p className="nav-label">{section}</p>

                    {sectionItems.map((item) => (
                      <button
                        key={item.name}
                        className={`nav-item ${
                          activeNav === item.name ? 'active' : ''
                        }`}
                        onClick={() => handleNavigation(item.name)}
                      >
                        <span className="nav-symbol">{item.symbol}</span>
                        <span className="nav-text">{item.name}</span>

                        {activeNav === item.name && (
                          <span className="nav-active-dot" />
                        )}
                      </button>
                    ))}
                  </div>
                )
              }
            )}
          </nav>

          <div className="sidebar-bottom">
            <div className="demo-tag">
              <span className="demo-dot" />
              DEMO ACCOUNT
            </div>

            <div className="profile">
              <div className="avatar">S</div>
              <div className="profile-details">
                <strong>Student User</strong>
                <span>College account</span>
              </div>
              <span className="profile-menu">···</span>
            </div>
          </div>
        </aside>

        <main className="main-content">
          <header className="topbar">

            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="main-navigation"
            >
              <span />
              <span />
              <span />
            </button>

            <div className="page-heading">
              <p className="eyebrow">STUDENT FINANCE</p>
              <h1>{activeNav}</h1>
              <p className="page-description">
                {pageDescriptions[activeNav]}
              </p>
            </div>

            <div className="topbar-right">
              <button
                type="button"
                className="theme-toggle"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                aria-pressed={theme === 'dark'}
                title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {theme === 'light' ? '☾' : '☀'}
              </button>

              <div className="sample-status">
                <span className="sample-status-dot" />
                Sample data
              </div>

              <div className="top-avatar">S</div>
            </div>

          </header>

          <div className="page-content">
            {renderPage()}
          </div>
        </main>
      </div>
    </TransactionProvider>
  )
}

export default App
