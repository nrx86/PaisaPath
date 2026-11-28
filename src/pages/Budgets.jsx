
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

  useEffect(() => {
    localStorage.setItem('paisapath_budgets', JSON.stringify(budgets))
  }, [budgets])

  const monthlyBudgets = budgets[currentMonth] || {}

  // Calculate monthly spending for each category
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

  const totalBudget = Object.values(monthlyBudgets)
    .reduce((total, amount) => total + amount, 0)

  const totalSpent = Object.keys(monthlyBudgets)
  .reduce(
    (total, category) => total + (categorySpending[category] || 0),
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
    `₹${amount.toLocaleString('en-IN')}`

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const amount = Number(formData.amount)

    if (!Number.isFinite(amount) || amount <= 0) return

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

    setShowForm(false)
  }

  const budgetEntries = Object.entries(monthlyBudgets)

  return (
    <div className="budgets-page">
      <div className="transactions-heading">
        <div>
          <h2>Manage your budgets</h2>
          <p>Set limits and keep your spending on track.</p>
        </div>

        <button
          className="add-transaction-button"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : '+ Set Budget'}
        </button>
      </div>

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

          <button type="submit" className="add-transaction-button">
            Save Budget
          </button>
        </form>
      )}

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
              const isOverBudget = spent > limit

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
                        isOverBudget ? 'over-budget' : ''
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="budget-item-footer">
                    <span>
                      {percentage.toFixed(0)}% used
                    </span>

                    <strong className={isOverBudget ? 'expense' : 'income'}>
                      {isOverBudget
                        ? `${formatCurrency(spent - limit)} over budget`
                        : `${formatCurrency(limit - spent)} remaining`}
                    </strong>
                  </div>
                </div>
              )
            })}
                    </div>
        )}

        {unbudgetedSpending > 0 && (
          <div className="unbudgeted-notice">
            <span>Unbudgeted spending</span>
            <strong>
              {formatCurrency(unbudgetedSpending)}
            </strong>
          </div>
        )}
      </section>
    </div>
  )
}

export default Budgets
