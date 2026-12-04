
import { useEffect, useState } from 'react'
import { TransactionProvider } from './context/TransactionContext'
import { BudgetProvider } from './context/BudgetContext'
import { supabase } from './lib/supabaseClient'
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

// --------------------------------------------------
// AUTHENTICATION PAGE
// --------------------------------------------------

function LoginPage({ theme, toggleTheme }) {
  const [activeTab, setActiveTab] = useState('login')

  const [fullName, setFullName] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setMessage('')

    // Signup validation
    if (activeTab === 'signup') {
      if (!fullName.trim()) {
        setError('Please enter your full name.')
        return
      }

      const cleanedMobileNumber = mobileNumber.replace(/\D/g, '')

      if (!/^[6-9]\d{9}$/.test(cleanedMobileNumber)) {
        setError('Please enter a valid 10-digit Indian mobile number.')
        return
      }

      if (password !== confirmPassword) {
        setError('The passwords do not match.')
        return
      }
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    setIsSubmitting(true)

    try {
      if (activeTab === 'login') {
        const { error: authError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          })

        if (authError) throw authError
      } else {
        const cleanedMobileNumber = mobileNumber.replace(/\D/g, '')

        const { data, error: authError } =
          await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              data: {
                full_name: fullName.trim(),
                mobile_number: cleanedMobileNumber,
              },
            },
          })

        if (authError) throw authError

        if (data.session) {
          setMessage('Welcome to PaisaPath! Your account is ready.')
        } else {
          throw new Error(
            'Account created, but no login session was returned. Please try logging in.'
          )
        }
      }
    } catch (authError) {
      setError(
        authError.message || 'Authentication failed. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const switchTab = (tab) => {
    setActiveTab(tab)
    setError('')
    setMessage('')
    setPassword('')
    setConfirmPassword('')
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

        <div className="login-tabs">
          <button
            type="button"
            className={activeTab === 'login' ? 'active' : ''}
            onClick={() => switchTab('login')}
          >
            Log In
          </button>

          <button
            type="button"
            className={activeTab === 'signup' ? 'active' : ''}
            onClick={() => switchTab('signup')}
          >
            Create Account
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {activeTab === 'signup' && (
            <>
              <label htmlFor="signup-name">Full name</label>

              <input
                id="signup-name"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                autoComplete="name"
                maxLength={100}
                required
              />

              <label htmlFor="signup-mobile">Mobile number</label>

              <input
                id="signup-mobile"
                type="tel"
                placeholder="Enter your 10-digit mobile number"
                value={mobileNumber}
                onChange={(event) =>
                  setMobileNumber(event.target.value.replace(/[^\d+\s()-]/g, ''))
                }
                autoComplete="tel"
                inputMode="tel"
                maxLength={16}
                required
              />
            </>
          )}

          <label htmlFor="login-email">Email address</label>

          <input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="login-password">Password</label>

          <div className="password-input-wrap">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={
                activeTab === 'login'
                  ? 'current-password'
                  : 'new-password'
              }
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
              <label htmlFor="confirm-password">
                Confirm password
              </label>

              <input
                id="confirm-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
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

          {message && (
            <p className="login-success" role="status">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? 'Please wait...'
              : activeTab === 'login'
                ? 'Log In'
                : 'Create Account'}
          </button>
        </form>

        <p className="login-demo-note">
          Your account is secured by Supabase authentication.
        </p>
      </section>
    </main>
  )
}

// --------------------------------------------------
// MAIN APPLICATION
// --------------------------------------------------

function App() {
  const [activeNav, setActiveNav] = useState('Dashboard')

  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => window.innerWidth > 768
  )

  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [detailPage, setDetailPage] = useState(null)

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('paisapath_theme')
    return savedTheme === 'dark' ? 'dark' : 'light'
  })

  // Restore the Supabase session and listen for authentication changes.
  useEffect(() => {
    let isMounted = true

    const loadSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession()

        if (error) throw error

        if (isMounted) {
          setSession(data.session ?? null)
          setAuthLoading(false)
        }
      } catch (error) {
        console.error('Session loading error:', error.message)

        if (isMounted) {
          setSession(null)
          setAuthLoading(false)
        }
      }
    }

    loadSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setAuthLoading(false)
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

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

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Logout failed:', error.message)
    }
  }

  const handleNavigation = (pageName) => {
    setActiveNav(pageName)
    setDetailPage(null)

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

  // --------------------------------------------------
  // AUTHENTICATION LOADING SCREEN
  // --------------------------------------------------

  if (authLoading) {
    return (
      <main className="login-page">
        <section className="login-card">
          <img
            src={paisapathLogo}
            alt="PaisaPath"
            className="login-logo"
          />
          <p>Restoring your secure session...</p>
        </section>
      </main>
    )
  }

  // --------------------------------------------------
  // LOGIN SCREEN
  // --------------------------------------------------

  if (!session) {
    return (
      <LoginPage
        theme={theme}
        toggleTheme={toggleTheme}
      />
    )
  }

  // --------------------------------------------------
  // AUTHENTICATED APPLICATION
  // --------------------------------------------------

  return (
    <TransactionProvider
      key={session.user.id}
      userId={session.user.id}
    >
      <BudgetProvider userId={session.user.id}>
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
            {[
              'OVERVIEW',
              'MANAGE MONEY',
              'ANALYSIS',
              'PREFERENCES',
            ].map((section) => {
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
                      } ${
                        item.name === 'Can I Afford This?'
                          ? 'nav-item-featured'
                          : ''
                      }`}
                      onClick={() => handleNavigation(item.name)}
                      aria-current={
                        activeNav === item.name ? 'page' : undefined
                      }
                    >
                      <span className="nav-symbol">
                        {item.symbol}
                      </span>

                      <span className="nav-text">
                        {item.name}

                        {item.name === 'Can I Afford This?' && (
                          <small className="nav-featured-subtitle">
                            Decision Studio
                          </small>
                        )}
                      </span>

                      {item.name === 'Can I Afford This?' && (
                        <span className="nav-featured-tag">
                          ✦
                        </span>
                      )}

                      {activeNav === item.name && (
                        <span className="nav-active-dot" />
                      )}
                    </button>
                  ))}
                </div>
              )
            })}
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
                aria-label={`Switch to ${
                  theme === 'light' ? 'dark' : 'light'
                } mode`}
                aria-pressed={theme === 'dark'}
                title={`Switch to ${
                  theme === 'light' ? 'dark' : 'light'
                } mode`}
              >
                {theme === 'light' ? '☾' : '☀'}
              </button>
            </div>

            <div className="demo-tag">
              <span className="demo-dot" />
              SECURE ACCOUNT
            </div>

            <div className="profile">
              <div className="avatar">
                {session.user.email?.charAt(0).toUpperCase() || 'S'}
              </div>

              <div className="profile-details">
                <strong>
                  {session.user.user_metadata?.full_name ||
                    session.user.email?.split('@')[0] ||
                    'Student'}
                </strong>
                <span>{session.user.email}</span>
              </div>

              <button
                type="button"
                className="profile-menu"
                onClick={handleLogout}
                title="Log out"
                aria-label="Log out"
              >
                Log out
              </button>
            </div>
          </div>
        </aside>

        <main className="main-content">
          <header className="topbar">
            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setIsSidebarOpen((open) => !open)}
              aria-label={
                isSidebarOpen ? 'Close menu' : 'Open menu'
              }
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
                Signed in
              </div>

              <div className="top-avatar">
                {session.user.email?.charAt(0).toUpperCase() || 'S'}
              </div>
            </div>
          </header>

          <div className="page-content">
            {renderPage()}
          </div>
        </main>
      </div>
      </BudgetProvider>
    </TransactionProvider>
  )
}

export default App
