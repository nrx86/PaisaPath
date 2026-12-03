
import { useEffect, useState } from 'react'
import { TransactionProvider } from './context/TransactionContext'
import './App.css'

import TransactionDetails from './pages/TransactionDetails'
import Transactions from './pages/Transactions'
import Dashboard from './pages/Dashboard'
import Budgets from './pages/Budgets'
import SavingsGoals from './pages/SavingsGoals'
import Insights from './pages/Insights'
import CanIAfford from './pages/CanIAfford'
import Preferences from './pages/Preferences'

import paisapathLogo from './assets/paisapath-logo.png'

const navItems = [
  { name: 'Dashboard', symbol: '⌂', section: 'OVERVIEW' },
  { name: 'Transactions', symbol: '↔', section: 'MANAGE MONEY' },
  { name: 'Budgets', symbol: '▤', section: 'MANAGE MONEY' },
  { name: 'Savings Goals', symbol: '◎', section: 'MANAGE MONEY' },
  { name: 'Insights', symbol: '⌁', section: 'ANALYSIS' },
  { name: 'Can I Afford This?', symbol: '₹', section: 'ANALYSIS' },
  { name: 'Preferences', symbol: '⚙', section: 'PREFERENCES' },
]

const pageDescriptions = {
  Dashboard: 'A clear picture of where your money stands.',
  Transactions: 'Every rupee in and out, in one place.',
  Budgets: 'Give your spending a plan and keep it on track.',
  'Savings Goals': 'Small steps today. Bigger goals tomorrow.',
  Insights: 'Understand your habits, not just your numbers.',
  'Can I Afford This?': 'Think it through before you spend.',
  Preferences: 'Manage your account preferences.',
}

// Temporary demo login. Real authentication will be integrated with Supabase.
function LoginPage({ onContinue, theme, toggleTheme }) {
  const [activeTab, setActiveTab] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')

    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

    if (!emailIsValid) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.trim().length < 6) {
      setError('Enter at least 6 characters for the demo password.')
      return
    }

    if (activeTab === 'signup' && password !== confirmPassword) {
      setError('The passwords do not match.')
      return
    }

    // Demo only: credentials are not stored or transmitted.
    onContinue()
  }

  return (
    <main className="login-page">
      <div className="login-theme-control">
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
      </div>

      <section className="login-card">
        <img
          src={paisapathLogo}
          alt="PaisaPath"
          className="login-logo"
        />

        <div className="login-intro">
          <p className="eyebrow">YOUR MONEY, YOUR PATH</p>
          <h1>Welcome to PaisaPath.</h1>
          <p>Take control of your money, one step at a time.</p>
        </div>

        <div className="login-prototype-notice">
          <span className="demo-dot" />
          PROTOTYPE — NOT REAL AUTHENTICATION
        </div>

        <div className="login-tabs">
          <button
            type="button"
            className={activeTab === 'login' ? 'active' : ''}
            onClick={() => {
              setActiveTab('login')
              setError('')
            }}
          >
            Log In
          </button>

          <button
            type="button"
            className={activeTab === 'signup' ? 'active' : ''}
            onClick={() => {
              setActiveTab('signup')
              setError('')
            }}
          >
            Create Account
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="off"
            required
          />

          <label htmlFor="login-password">Password</label>

          <div className="password-input-wrap">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter a demo password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              className="password-visibility"
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {activeTab === 'signup' && (
            <>
              <label htmlFor="confirm-password">Confirm password</label>
              <input
                id="confirm-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter your demo password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                required
              />
            </>
          )}

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="login-submit">
            {activeTab === 'login' ? 'Continue to Demo' : 'Create Demo Profile'}
          </button>
        </form>

        <p className="login-demo-note">
          This is a visual prototype. Any valid-looking email and a demo
          password can be used. No account is created and no credentials
          are saved or transmitted.
        </p>
      </section>
    </main>
  )
}

function App() {
  const [activeNav, setActiveNav] = useState('Dashboard')

  // Desktop starts expanded; mobile starts with its drawer closed.
  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => window.innerWidth > 768
  )

  const [showLogin, setShowLogin] = useState(true)
  const [detailPage, setDetailPage] = useState(null)

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('paisapath_theme')
    return savedTheme === 'dark' ? 'dark' : 'light'
  })

  // Apply and persist the selected theme globally.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('paisapath_theme', theme)
  }, [theme])

  // Keep sidebar behavior correct when crossing the desktop/mobile breakpoint.
  useEffect(() => {
    const handleResize = () => {
      setIsSidebarOpen(window.innerWidth > 768)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  // Close the sidebar with Escape.
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsSidebarOpen(false)
      }
    }

    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  // Prevent background scrolling only when the mobile drawer is open.
  useEffect(() => {
    if (window.innerWidth > 768 || !isSidebarOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isSidebarOpen])

  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === 'light' ? 'dark' : 'light'
    )
  }

  const handleNavigation = (pageName) => {
    setActiveNav(pageName)
    setDetailPage(null)

    // Desktop keeps its expanded/collapsed state.
    // Mobile closes the drawer after page selection.
    if (window.innerWidth <= 768) {
      setIsSidebarOpen(false)
    }
  }

  const renderPage = () => {
    if (detailPage) {
      return (
        <TransactionDetails
          type={detailPage.type}
          category={detailPage.category}
          onBack={() => setDetailPage(null)}
        />
      )
    }

    switch (activeNav) {
      case 'Dashboard':
        return (
          <Dashboard
            onOpenDetails={(details) => setDetailPage(details)}
          />
        )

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

      case 'Preferences':
        return <Preferences />

      default:
        return <Dashboard />
    }
  }

  return (
    <TransactionProvider>
      {showLogin ? (
        <LoginPage
          onContinue={() => setShowLogin(false)}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      ) : (
        <div
          className={`app-shell ${
            isSidebarOpen ? '' : 'sidebar-collapsed'
          }`}
        >
          {isSidebarOpen && (
            <button
              type="button"
              className="mobile-menu-backdrop"
              aria-label="Close navigation menu"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          <aside
            id="main-navigation"
            className={`sidebar ${
              isSidebarOpen ? 'mobile-open' : ''
            }`}
          >
            <div className="brand">
              <img
                src={paisapathLogo}
                alt="PaisaPath"
                className="brand-logo"
              />
            </div>

            <div className="sidebar-divider" />

            <nav className="navigation" aria-label="Main navigation">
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
                          type="button"
                          key={item.name}
                          className={`nav-item ${
                            activeNav === item.name ? 'active' : ''
                          }`}
                          onClick={() => handleNavigation(item.name)}
                          aria-current={
                            activeNav === item.name ? 'page' : undefined
                          }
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
              <div className="sidebar-theme-control">
                <div className="sidebar-theme-label">
                  <span>Appearance</span>
                  <small>
                    {theme === 'dark' ? 'Dark mode' : 'Light mode'}
                  </small>
                </div>

                <button
                  type="button"
                  className="theme-toggle sidebar-theme-toggle"
                  onClick={toggleTheme}
                  aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                  aria-pressed={theme === 'dark'}
                  title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                >
                  {theme === 'light' ? '☾' : '☀'}
                </button>
              </div>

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
                onClick={() => setIsSidebarOpen((open) => !open)}
                aria-label={isSidebarOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isSidebarOpen}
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
      )}
    </TransactionProvider>
  )
}

export default App
