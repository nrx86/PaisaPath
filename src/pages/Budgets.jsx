
import { useState } from 'react'
import { useTransactions } from '../context/TransactionContext'
import { useBudgets } from '../context/BudgetContext'

const budgetCategories = [
  'Food',
  'Travel',
  'Shopping',
  'Education',
  'Entertainment',
  'Health',
  'Other',
]

function Budgets() {
  const { transactions } = useTransactions()
  const { budgets, saveBudget, loading, error } = useBudgets()

  const date = new Date()
  const currentMonth = `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, '0')}`

  const [formData, setFormData] = useState({
    category: 'Food',
    amount: '',
  })

  const [showForm, setShowForm] = useState(false)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const monthlyBudgets = budgets[currentMonth] || {}

  const categorySpending = transactions
    .filter(
      (item) =>
        item.type === 'expense' &&
        item.date?.startsWith(currentMonth)
    )
    .reduce((totals, item) => {
      totals[item.category] =
        (totals[item.category] || 0) + Number(item.amount || 0)

      return totals
    }, {})

  const totalBudget = Object.values(monthlyBudgets)
    .reduce((total, amount) => total + Number(amount || 0), 0)

  const totalSpent = Object.keys(monthlyBudgets)
    .reduce(
      (total, category) =>
        total + (categorySpending[category] || 0),
      0
    )

  const unbudgetedSpending = Object.keys(categorySpending)
    .filter(
      (category) =>
        !Object.prototype.hasOwnProperty.call(monthlyBudgets, category)
    )
    .reduce(
      (total, category) => total + categorySpending[category],
      0
    )

  const remaining = totalBudget - totalSpent

  const formatCurrency = (amount) =>
    `${amount < 0 ? '-' : ''}₹${Math.abs(amount).toLocaleString('en-IN')}`

  const getBudgetStatus = (spent, limit) => {
    const percentage = limit > 0 ? (spent / limit) * 100 : 0

    if (percentage > 100) {
      return {
        label: 'Exceeded',
        message: `${formatCurrency(spent - limit)} over your limit`,
        className: 'over-budget',
      }
    }

    if (percentage >= 100) {
      return {
        label: 'Limit reached',
        message: 'Your entire budget has been used',
        className: 'budget-warning',
      }
    }

    if (percentage >= 80) {
      return {
        label: 'Warning',
        message: `${formatCurrency(limit - spent)} remaining`,
        className: 'budget-warning',
      }
    }

    return {
      label: 'Healthy',
      message: `${formatCurrency(limit - spent)} remaining`,
      className: 'budget-healthy',
    }
  }

  const budgetEntries = Object.entries(monthlyBudgets)

  const warningCount = budgetEntries.filter(([category, limit]) => {
    const spent = categorySpending[category] || 0
    const percentage = limit > 0 ? (spent / limit) * 100 : 0

    return percentage >= 80 && percentage <= 100
  }).length

  const exceededCount = budgetEntries.filter(([category, limit]) => {
    const spent = categorySpending[category] || 0
    return spent > limit
  }).length

  const healthyCount =
    budgetEntries.length - warningCount - exceededCount

  const overallPercentage = totalBudget > 0
    ? (totalSpent / totalBudget) * 100
    : 0

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const amount = Number(formData.amount)

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError('Enter a valid budget amount greater than zero.')
      return
    }

    setSaving(true)
    setFormError('')

    try {
      await saveBudget(formData.category, amount, currentMonth)

      setFormData({
        category: 'Food',
        amount: '',
      })

      setShowForm(false)
    } catch (err) {
      setFormError(
        err.message || 'Unable to save budget. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="budgets-page redesigned-budgets">

      {loading && (
        <p role="status">Loading your budgets...</p>
      )}

      {error && (
        <p className="budget-form-error" role="alert">
          {error}
        </p>
      )}

      {/* Introduction */}
      <section className="budgets-intro">
        <div>
          <span className="section-kicker">PLAN YOUR SPENDING</span>
          <h2>Give every rupee a direction.</h2>
          <p>
            Set monthly limits, track your progress and stay in control.
          </p>
        </div>

        <button
          type="button"
          className="budget-add-button"
          onClick={() => {
            setShowForm((previous) => !previous)
            setFormError('')
          }}
        >
          <span>{showForm ? '×' : '+'}</span>
          {showForm ? 'Close form' : 'Set a budget'}
        </button>
      </section>

      {/* Overall budget hero */}
      <section className="budget-hero">
        <div className="budget-hero-top">
          <span>MONTHLY BUDGET OVERVIEW</span>
          <span>{currentMonth}</span>
        </div>

        <div className="budget-hero-figures">
          <div>
            <p>TOTAL ALLOCATION</p>
            <h2>{formatCurrency(totalBudget)}</h2>
          </div>

          <div className="budget-hero-spent">
            <p>SPENT SO FAR</p>
            <strong>{formatCurrency(totalSpent)}</strong>
          </div>
        </div>

        <div className="budget-overall-track">
          <div
            className="budget-overall-fill"
            style={{
              width: `${Math.min(overallPercentage, 100)}%`,
            }}
          />
        </div>

        <div className="budget-hero-footer">
          <span>{overallPercentage.toFixed(0)}% of allocation used</span>
          <strong className={remaining < 0 ? 'budget-negative' : ''}>
            {formatCurrency(remaining)} {remaining >= 0 ? 'remaining' : 'over budget'}
          </strong>
        </div>
      </section>

      {/* Summary cards */}
      <section className="budget-summary-grid">

        <div className="budget-summary-card">
          <span className="budget-summary-symbol">✓</span>
          <p>HEALTHY</p>
          <strong>{healthyCount}</strong>
          <span className="budget-summary-caption">
            Within safe limits
          </span>
        </div>

        <div className="budget-summary-card warning-summary">
          <span className="budget-summary-symbol">!</span>
          <p>NEEDS ATTENTION</p>
          <strong>{warningCount}</strong>
          <span className="budget-summary-caption">
            At least 80% used
          </span>
        </div>

        <div className="budget-summary-card exceeded-summary">
          <span className="budget-summary-symbol">↗</span>
          <p>EXCEEDED</p>
          <strong>{exceededCount}</strong>
          <span className="budget-summary-caption">
            Above budget limits
          </span>
        </div>

      </section>

      {/* Budget form */}
      {showForm && (
        <form className="budget-editor" onSubmit={handleSubmit}>

          <div className="budget-editor-heading">
            <div>
              <span className="section-kicker">MONTHLY PLANNING</span>
              <h3>Set your category limit</h3>
            </div>

            <button
              type="button"
              className="budget-close-button"
              onClick={() => {
                setShowForm(false)
                setFormError('')
              }}
              aria-label="Close budget form"
            >
              ×
            </button>
          </div>

          <div className="budget-editor-fields">
            <label>
              Category
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                {budgetCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Monthly budget (₹)
              <input
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                placeholder="Enter your spending limit"
                required
              />
            </label>
          </div>

          {formError && (
            <p className="budget-form-error" role="alert">
              {formError}
            </p>
          )}

          <div className="budget-editor-actions">
            <button
              type="button"
              className="budget-cancel-button"
              onClick={() => {
                setShowForm(false)
                setFormError('')
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="budget-save-button"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save budget'}
            </button>
          </div>

        </form>
      )}

      {/* Category budget tracking */}
      <section className="budget-tracking-card">

        <div className="budget-tracking-heading">
          <div>
            <span className="section-kicker">CATEGORY PERFORMANCE</span>
            <h3>Your monthly budgets</h3>
            <p>See how each category is progressing.</p>
          </div>

          <span className="budget-category-count">
            {budgetEntries.length} categories
          </span>
        </div>

        {budgetEntries.length === 0 ? (
          <div className="budget-empty">
            <span>₹</span>
            <strong>No budgets set yet</strong>
            <p>Create your first monthly category budget to get started.</p>
          </div>
        ) : (
          <div className="budget-tracking-list">
            {budgetEntries.map(([category, limit]) => {
              const spent = categorySpending[category] || 0
              const percentage = limit > 0 ? (spent / limit) * 100 : 0
              const progress = Math.min(percentage, 100)
              const status = getBudgetStatus(spent, limit)

              return (
                <div className="budget-tracking-item" key={category}>

                  <div className="budget-tracking-top">
                    <div>
                      <strong>{category}</strong>
                      <span>
                        {formatCurrency(spent)} of {formatCurrency(limit)}
                      </span>
                    </div>

                    <span className={`budget-status-pill ${status.className}`}>
                      {status.label}
                    </span>
                  </div>

                  <div className="budget-progress-track">
                    <div
                      className={`budget-progress-fill ${status.className}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="budget-tracking-bottom">
                    <span>{percentage.toFixed(0)}% used</span>
                    <strong className={status.className}>
                      {status.message}
                    </strong>
                  </div>

                </div>
              )
            })}
          </div>
        )}

        {unbudgetedSpending > 0 && (
          <div className="budget-unbudgeted-alert">
            <div>
              <strong>Unbudgeted spending detected</strong>
              <p>Some spending belongs to categories without a monthly limit.</p>
            </div>

            <strong>{formatCurrency(unbudgetedSpending)}</strong>
          </div>
        )}

      </section>

    </div>
  )
}

export default Budgets
