
import { useMemo, useState } from 'react'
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

function readLocalStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function evaluatePurchase({
  balance,
  essentialExpenses,
  savingsCommitments,
  purchasePrice,
  category,
  categoryBudget,
  categorySpent,
  hasCategoryBudget,
}) {
  const values = [
    balance,
    essentialExpenses,
    savingsCommitments,
    purchasePrice,
  ]

  if (
    values.some(
      (value) =>
        value === '' ||
        value === null ||
        value === undefined
    )
  ) {
    return {
      status: 'NEED_MORE_INFO',
      message: 'Complete all financial fields to evaluate this purchase.',
    }
  }

  if (
    values.some(
      (value) =>
        !Number.isFinite(Number(value)) ||
        Number(value) < 0
    )
  ) {
    return {
      status: 'NEED_MORE_INFO',
      message: 'Please enter valid non-negative amounts.',
    }
  }

  const balanceAmount = Number(balance)
  const essentials = Number(essentialExpenses)
  const commitments = Number(savingsCommitments)
  const price = Number(purchasePrice)

  const discretionaryAmount =
    balanceAmount - essentials - commitments

  const remainingAfterPurchase =
    discretionaryAmount - price

  const budgetRemaining = hasCategoryBudget
    ? categoryBudget - categorySpent
    : null

  const resultDetails = {
    discretionaryAmount,
    remainingAfterPurchase,
    budgetRemaining,
    categoryBudget,
    categorySpent,
    category,
  }

  if (discretionaryAmount < 0) {
    return {
      status: 'NOT_RECOMMENDED',
      ...resultDetails,
      message:
        'Your essential expenses and upcoming savings commitments exceed your recorded balance.',
    }
  }

if (price > discretionaryAmount) {
  return {
    status: 'NOT_RECOMMENDED',
    ...resultDetails,
    message: 'The purchase exceeds your available discretionary funds.',
  }
}

  if (price > discretionaryAmount) {
    return {
      status: 'WAIT',
      ...resultDetails,
      message:
        'This purchase would use money reserved for essential expenses or savings commitments.',
    }
  }

  if (
    hasCategoryBudget &&
    price > Math.max(0, budgetRemaining)
  ) {
    return {
      status: 'WAIT',
      ...resultDetails,
      message:
        'You have enough overall discretionary funds, but this purchase would exceed the remaining budget for this category.',
    }
  }

  return {
    status: 'AFFORDABLE',
    ...resultDetails,
    message:
      'This purchase fits your available discretionary funds and remaining category budget.',
  }
}

function CanIAfford() {
  const { transactions, openingBalance } = useTransactions()

  const currentMonth = new Date().toLocaleDateString('en-CA', {
    year: 'numeric',
    month: '2-digit',
  })

  const budgets = useMemo(
    () => readLocalStorage('paisapath_budgets', {}),
    []
  )

  const savingsGoals = useMemo(
    () => readLocalStorage('paisapath_savings_goals', []),
    []
  )

  const monthlyBudgets = budgets[currentMonth] || {}

  const recordedBalance = useMemo(() => {
    return transactions.reduce((balance, item) => {
      const amount = Number(item.amount) || 0

      return balance + (
        item.type === 'income' ? amount : -amount
      )
    }, openingBalance)
  }, [transactions, openingBalance])

  const savedGoalsAmount = useMemo(() => {
    return savingsGoals.reduce((total, goal) => {
      return total + (Number(goal.saved) || 0)
    }, 0)
  }, [savingsGoals])

  const categorySpending = useMemo(() => {
    return transactions
      .filter(
        (item) =>
          item.type === 'expense' &&
          item.date?.startsWith(currentMonth)
      )
      .reduce((totals, item) => {
        totals[item.category] =
          (totals[item.category] || 0) +
          (Number(item.amount) || 0)

        return totals
      }, {})
  }, [transactions, currentMonth])

  const [formData, setFormData] = useState({
    product: '',
    category: 'Other',
    price: '',
    essentialExpenses: '',
    savingsCommitments: '',
  })

  const [result, setResult] = useState(null)

  const formatCurrency = (amount) => {
    const value = Number(amount) || 0

    return `${value < 0 ? '-' : ''}₹${Math.abs(value).toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    })}`
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setResult(null)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const category = formData.category

    const hasCategoryBudget =
      Object.prototype.hasOwnProperty.call(
        monthlyBudgets,
        category
      )

    const categoryBudget = hasCategoryBudget
      ? Number(monthlyBudgets[category]) || 0
      : 0

    const categorySpent =
      categorySpending[category] || 0

    const evaluation = evaluatePurchase({
      balance: recordedBalance,
      essentialExpenses: formData.essentialExpenses,
      savingsCommitments: formData.savingsCommitments,
      purchasePrice: formData.price,
      category,
      categoryBudget,
      categorySpent,
      hasCategoryBudget,
    })

    setResult(evaluation)
  }

  const statusLabels = {
    AFFORDABLE: 'Affordable',
    WAIT: 'Consider waiting',
    NOT_RECOMMENDED: 'Not recommended',
    NEED_MORE_INFO: 'More information needed',
  }

  return (
    <div className="afford-page">
      <div className="transactions-heading">
        <div>
          <h2>Think before you spend.</h2>
          <p>
            Understand how a purchase fits into your finances.
          </p>
        </div>
      </div>

      {/* Recorded balance */}
      <section className="transaction-summary">
        <div className="transaction-stat">
          <span>Net balance from all logged transactions</span>

          <strong>
            {formatCurrency(recordedBalance)}
          </strong>

          <small>
            Calculated from recorded income, expenses and opening
            balance. This may differ from your actual bank balance.
          </small>
        </div>
      </section>

      {/* Financial context */}
      <section className="transaction-summary">
        <div className="transaction-stat">
          <span>Existing savings goals</span>

          <strong className="income">
            {formatCurrency(savedGoalsAmount)}
          </strong>
        </div>

        <div className="transaction-stat">
          <span>Active monthly budgets</span>

          <strong>
            {Object.keys(monthlyBudgets).length}
          </strong>
        </div>
      </section>

      {/* Purchase form */}
      <section className="transactions-table-panel">
        <h3>Evaluate a purchase</h3>

        <form
          className="transaction-form"
          onSubmit={handleSubmit}
        >
          <label>
            What do you want to buy?

            <input
              name="product"
              value={formData.product}
              onChange={handleChange}
              placeholder="e.g. Wireless headphones"
              required
            />
          </label>

          <label>
            Purchase category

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
            Purchase price (₹)

            <input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              value={formData.price}
              onChange={handleChange}
              placeholder="Enter price"
              required
            />
          </label>

          <label>
            Upcoming essential expenses (₹)

            <input
              name="essentialExpenses"
              type="number"
              min="0"
              step="0.01"
              value={formData.essentialExpenses}
              onChange={handleChange}
              placeholder="Enter amount"
              required
            />
          </label>

          <label>
            Upcoming savings commitments (₹)

            <input
              name="savingsCommitments"
              type="number"
              min="0"
              step="0.01"
              value={formData.savingsCommitments}
              onChange={handleChange}
              placeholder="Enter amount"
              required
            />
          </label>

          <button
            type="submit"
            className="add-transaction-button"
          >
            Check affordability
          </button>
        </form>
      </section>

      {/* Evaluation results */}
      {result && (
        <section className="transactions-table-panel">
          <h3>Purchase evaluation</h3>

          <strong>
            {statusLabels[result.status] || result.status}
          </strong>

          <p>{result.message}</p>

          {result.discretionaryAmount !== undefined && (
            <>
              <div className="financial-insight-list">
                <div className="financial-insight">
                  <span>Available discretionary funds</span>

                  <strong>
                    {formatCurrency(result.discretionaryAmount)}
                  </strong>
                </div>

                <div className="financial-insight">
                  <span>Remaining after purchase</span>

                  <strong
                    className={
                      result.remainingAfterPurchase < 0
                        ? 'expense'
                        : 'income'
                    }
                  >
                    {formatCurrency(result.remainingAfterPurchase)}
                  </strong>
                </div>
              </div>

              {result.budgetRemaining !== null && (
                <div className="financial-insight-list">
                  <h4>Category budget check</h4>

                  <div className="financial-insight">
                    <span>{result.category} budget</span>

                    <strong>
                      {formatCurrency(result.categoryBudget)}
                    </strong>
                  </div>

                  <div className="financial-insight">
                    <span>Already spent this month</span>

                    <strong>
                      {formatCurrency(result.categorySpent)}
                    </strong>
                  </div>

                  <div className="financial-insight">
                    <span>Budget remaining before purchase</span>

                    <strong
                      className={
                        result.budgetRemaining < 0
                          ? 'expense'
                          : ''
                      }
                    >
                      {formatCurrency(result.budgetRemaining)}
                    </strong>
                  </div>
                </div>
              )}

              {!Object.prototype.hasOwnProperty.call(
                monthlyBudgets,
                formData.category
              ) && (
                <p>
                  No monthly budget is set for {formData.category}.
                  This purchase was evaluated using your available
                  discretionary funds instead.
                </p>
              )}
            </>
          )}
        </section>
      )}

      <p className="empty-transactions">
        Existing savings goal amounts are displayed separately.
        Enter any additional upcoming savings commitments above.
      </p>
    </div>
  )
}

export default CanIAfford
