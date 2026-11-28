
import { useEffect, useState } from 'react'
import { useTransactions } from '../context/TransactionContext'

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

  const currentMonth = new Date().toLocaleDateString('en-CA', {
    year: 'numeric',
    month: '2-digit',
  })

  const [budgets, setBudgets] = useState(() => {
    try {
      const saved = localStorage.getItem('paisapath_budgets')
      return saved ? JSON.parse(saved) : {}
    } catch {
      return {}
    }
  })

  const [formData, setFormData] = useState({
    category: 'Food',
    amount: '',
  })

  const [showForm, setShowForm] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    localStorage.setItem('paisapath_budgets', JSON.stringify(budgets))
  }, [budgets])

  const monthlyBudgets = budgets[currentMonth] || {}

  // Calculate monthly spending by category
  const categorySpending = transactions
    .filter(
      (item) =>
        item.type === 'expense' &&
        item.date.startsWith(currentMonth)
    )
    .reduce((totals, item) => {
      totals[item.category] =
        (totals[item.category] || 0) + item.amount

      return totals
    }, {})

  // Overall budget calculations
  const totalBudget = Object.values(monthlyBudgets)
    .reduce((total, amount) => total + amount, 0)

  const totalSpent = Object.keys(monthlyBudgets)
    .reduce(
      (total, category) =>
        total + (categorySpending[category] || 0),
      0
    )

  const unbudgetedSpending = Object.keys(categorySpending)
    .filter((category) => !monthlyBudgets[category])
    .reduce(
      (total, category) => total + categorySpending[category],
      0
    )

  const remaining = totalBudget - totalSpent

  const formatCurrency = (amount) =>
    `${amount < 0 ? '-' : ''}₹${Math.abs(amount).toLocaleString('en-IN')}`

  // Determine budget health
  const getBudgetStatus = (spent, limit) => {
    const percentage = (spent / limit) * 100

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

  // Count categories by budget status
  const budgetEntries = Object.entries(monthlyBudgets)

  const warningCount = budgetEntries.filter(([category, limit]) => {
    const spent = categorySpending[category] || 0
    const percentage = (spent / limit) * 100

    return percentage >= 80 && percentage <= 100
  }).length

  const exceededCount = budgetEntries.filter(([category, limit]) => {
    const spent = categorySpending[category] || 0
    return spent > limit
  }).length

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setFormError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const amount = Number(formData.amount)

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError('Enter a valid budget amount greater than zero.')
      return
    }

    setBudgets((previous) => ({
      ...previous,
      [currentMonth]: {
        ...previous[currentMonth],
        [formData.category]: amount,
      },
    }))

    setFormData({
      category: 'Food',
      amount: '',
    })

    setFormError('')
    setShowForm(false)
  }

  return (
    <div className="budgets-page">
      <div className="transactions-heading">
        <div>
          <h2>Manage your budgets</h2>
          <p>Set limits and keep your spending on track.</p>
        </div>

        <button
          type="button"
          className="add-transaction-button"
          onClick={() => {
            setShowForm((previous) => !previous)
            setFormError('')
          }}
        >
          {showForm ? 'Cancel' : '+ Set Budget'}
        </button>
      </div>

      {/* Budget summary */}
      <section className="transaction-summary">
        <div className="transaction-stat">
          <span>Total budget</span>
          <strong>{formatCurrency(totalBudget)}</strong>
        </div>

        <div className="transaction-stat">
          <span>Total spent</span>
          <strong className="expense">
            {formatCurrency(totalSpent)}
          </strong>
        </div>

        <div className="transaction-stat">
          <span>Remaining</span>
          <strong className={remaining < 0 ? 'expense' : 'income'}>
            {formatCurrency(remaining)}
          </strong>
        </div>
      </section>

      {/* Budget health overview */}
      {budgetEntries.length > 0 && (
        <section className="transactions-table-panel">
          <h3>Budget health overview</h3>

          <div className="financial-insight-list">
            <div className="financial-insight">
              <span>Healthy budgets</span>
              <strong className="income">
                {budgetEntries.length - warningCount - exceededCount}
              </strong>
            </div>

            <div className="financial-insight">
              <span>Warning budgets</span>
              <strong className={warningCount > 0 ? 'budget-warning-text' : ''}>
                {warningCount}
              </strong>
            </div>

            <div className="financial-insight">
              <span>Exceeded budgets</span>
              <strong className={exceededCount > 0 ? 'expense' : ''}>
                {exceededCount}
              </strong>
            </div>
          </div>
        </section>
      )}

      {/* Create or update budget */}
      {showForm && (
        <form className="transaction-form" onSubmit={handleSubmit}>
          <h3>Set a monthly budget</h3>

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
            Budget amount (₹)
            <input
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={handleChange}
              placeholder="Enter monthly limit"
              required
            />
          </label>

          {formError && <p role="alert">{formError}</p>}

          <button type="submit" className="add-transaction-button">
            Save Budget
          </button>
        </form>
      )}

      {/* Category-wise budget tracking */}
      <section className="transactions-table-panel">
        <h3>Monthly category budgets</h3>

        {budgetEntries.length === 0 ? (
          <p className="empty-transactions">
            No budgets set for this month. Create your first budget!
          </p>
        ) : (
          <div className="budget-list">
            {budgetEntries.map(([category, limit]) => {
              const spent = categorySpending[category] || 0
              const percentage = (spent / limit) * 100
              const progress = Math.min(percentage, 100)
              const status = getBudgetStatus(spent, limit)

              return (
                <div className="budget-item" key={category}>
                  <div className="budget-item-heading">
                    <strong>{category}</strong>

                    <span>
                      {formatCurrency(spent)} / {formatCurrency(limit)}
                    </span>
                  </div>

                  <div className="category-track">
                    <div
                      className={`category-fill ${
                        percentage > 100 ? 'over-budget' :
                        percentage >= 80 ? 'budget-warning' : ''
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="budget-item-footer">
                    <span>{percentage.toFixed(0)}% used</span>

                    <strong className={status.className}>
                      {status.message}
                    </strong>
                  </div>

                  <div className={`budget-status ${status.className}`}>
                    {status.label}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Unbudgeted spending */}
        {unbudgetedSpending > 0 && (
          <div className="unbudgeted-notice">
            <span>Unbudgeted spending</span>
            <strong>{formatCurrency(unbudgetedSpending)}</strong>
          </div>
        )}
      </section>
    </div>
  )
}

export default Budgets
