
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
    return savingsGoals.reduce(
      (total, goal) => total + (Number(goal.saved) || 0),
      0
    )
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

    const categorySpent = categorySpending[category] || 0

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

  const statusConfig = {
    AFFORDABLE: {
      label: 'Affordable',
      symbol: '✓',
      className: 'affordable',
      heading: 'This purchase fits your current plan.',
    },
    WAIT: {
      label: 'Consider waiting',
      symbol: '!',
      className: 'wait',
      heading: 'Pause and review your category budget.',
    },
    NOT_RECOMMENDED: {
      label: 'Not recommended',
      symbol: '×',
      className: 'not-recommended',
      heading: 'This purchase may stretch your finances.',
    },
    NEED_MORE_INFO: {
      label: 'More information needed',
      symbol: '?',
      className: 'need-info',
      heading: 'Some information needs attention.',
    },
  }

  const status = result ? statusConfig[result.status] : null

  return (
    <div className="afford-page redesigned-afford">

      {/* Introduction */}
      <section className="afford-intro">
        <div>
          <span className="section-kicker">SMARTER SPENDING DECISIONS</span>
          <h2>Think before you spend.</h2>
          <p>
            Check how a purchase fits into your available money,
            upcoming commitments and monthly budget.
          </p>
        </div>
      </section>

      {/* Available balance */}
      <section className="afford-balance-hero">
        <div className="afford-balance-top">
          <span>YOUR RECORDED FINANCIAL POSITION</span>
          <span>LIVE TRANSACTION DATA</span>
        </div>

        <div className="afford-balance-main">
          <div>
            <p>RECORDED BALANCE</p>
            <h2>{formatCurrency(recordedBalance)}</h2>
          </div>

          <div className="afford-context-stats">
            <div>
              <span>Existing savings goals</span>
              <strong>{formatCurrency(savedGoalsAmount)}</strong>
            </div>
            <div>
              <span>Active monthly budgets</span>
              <strong>{Object.keys(monthlyBudgets).length}</strong>
            </div>
          </div>
        </div>

        <p className="afford-balance-note">
          Based on opening balance and logged transactions. This may
          differ from your actual bank balance.
        </p>
      </section>

      {/* Purchase evaluation form */}
      <section className="afford-workspace">

        <div className="afford-form-panel">
          <div className="afford-panel-heading">
            <span className="section-kicker">PURCHASE CHECK</span>
            <h3>What are you planning to buy?</h3>
            <p>
              Add the purchase details and your upcoming financial
              commitments to evaluate it.
            </p>
          </div>

          <form className="afford-form" onSubmit={handleSubmit}>

            <label className="afford-field afford-field-wide">
              What do you want to buy?
              <input
                name="product"
                value={formData.product}
                onChange={handleChange}
                placeholder="e.g. Wireless headphones"
                required
              />
            </label>

            <label className="afford-field">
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

            <label className="afford-field">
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

            <div className="afford-form-divider">
              <span>YOUR UPCOMING COMMITMENTS</span>
            </div>

            <label className="afford-field">
              Essential expenses (₹)
              <input
                name="essentialExpenses"
                type="number"
                min="0"
                step="0.01"
                value={formData.essentialExpenses}
                onChange={handleChange}
                placeholder="e.g. 1500"
                required
              />
              <small>Expenses you still need to cover.</small>
            </label>

            <label className="afford-field">
              Savings commitments (₹)
              <input
                name="savingsCommitments"
                type="number"
                min="0"
                step="0.01"
                value={formData.savingsCommitments}
                onChange={handleChange}
                placeholder="e.g. 1000"
                required
              />
              <small>Additional savings you plan to set aside.</small>
            </label>

            <button type="submit" className="afford-submit-button">
              Evaluate this purchase <span>→</span>
            </button>

          </form>
        </div>

        {/* Decision result */}
        <aside className="afford-result-panel">

          <div className="afford-result-heading">
            <span className="section-kicker">YOUR DECISION</span>
            <h3>Purchase assessment</h3>
          </div>

          {!result ? (
            <div className="afford-result-empty">
              <span>₹</span>
              <strong>Your assessment will appear here.</strong>
              <p>
                Complete the purchase details to see how it fits
                your current financial position.
              </p>
            </div>
          ) : (
            <div className={`afford-result-content ${status.className}`}>

              <div className="afford-result-status">
                <span>{status.symbol}</span>
                <div>
                  <small>RECOMMENDATION</small>
                  <strong>{status.label}</strong>
                </div>
              </div>

              <h4>{status.heading}</h4>
              <p className="afford-result-message">{result.message}</p>

              {result.discretionaryAmount !== undefined && (
                <>
                  <div className="afford-result-metrics">
                    <div>
                      <span>Available discretionary funds</span>
                      <strong>
                        {formatCurrency(result.discretionaryAmount)}
                      </strong>
                    </div>

                    <div>
                      <span>Remaining after purchase</span>
                      <strong className={
                        result.remainingAfterPurchase < 0
                          ? 'expense'
                          : 'income'
                      }>
                        {formatCurrency(result.remainingAfterPurchase)}
                      </strong>
                    </div>
                  </div>

                  {result.budgetRemaining !== null ? (
                    <div className="afford-category-check">
                      <span className="section-kicker">
                        CATEGORY BUDGET CHECK
                      </span>

                      <div>
                        <span>{result.category} budget</span>
                        <strong>{formatCurrency(result.categoryBudget)}</strong>
                      </div>

                      <div>
                        <span>Already spent this month</span>
                        <strong>{formatCurrency(result.categorySpent)}</strong>
                      </div>

                      <div>
                        <span>Remaining before purchase</span>
                        <strong className={
                          result.budgetRemaining < 0 ? 'expense' : ''
                        }>
                          {formatCurrency(result.budgetRemaining)}
                        </strong>
                      </div>
                    </div>
                  ) : (
                    <div className="afford-no-budget-note">
                      No monthly budget is set for {formData.category}.
                      This purchase was evaluated using your available
                      discretionary funds instead.
                    </div>
                  )}
                </>
              )}

            </div>
          )}

        </aside>
      </section>

      {/* Savings clarification */}
      <section className="afford-savings-note">
        <span>i</span>
        <p>
          Existing savings goal amounts are displayed separately and
          are not deducted automatically. Enter any additional upcoming
          savings commitments above to include them in this assessment.
        </p>
      </section>

    </div>
  )
}

export default CanIAfford
