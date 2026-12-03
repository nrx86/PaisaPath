
import { useMemo, useState } from 'react'
import { useTransactions } from '../context/TransactionContext'

const categories = [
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

function money(value) {
  const amount = Number(value) || 0
  return `${amount < 0 ? '-' : ''}₹${Math.abs(amount).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`
}

function getCurrentMonth() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function assessPurchase({
  balance,
  essentials,
  savings,
  price,
  categoryBudget,
  categorySpent,
  hasBudget,
  recurring,
}) {
  const available = balance - essentials - savings
  const remaining = available - price
  const budgetRemaining = hasBudget
    ? categoryBudget - categorySpent
    : null

  let status = 'AFFORDABLE'

  if (available < 0 || price > available) {
    status = 'NOT_RECOMMENDED'
  } else if (
    hasBudget &&
    price > Math.max(0, budgetRemaining)
  ) {
    status = 'WAIT'
  }

  if (recurring && status === 'AFFORDABLE') {
    status = 'REVIEW'
  }

  return {
    status,
    available,
    remaining,
    budgetRemaining,
    monthlyCost: recurring ? price : 0,
  }
}

function getGuidance(result, price, recurring) {
  if (!result) {
    return 'Add a purchase to start exploring your decision.'
  }

  if (result.status === 'NOT_RECOMMENDED') {
    return `This purchase costs ${money(price)}, while your available spending amount is ${money(result.available)}. It would leave you ${money(Math.abs(result.remaining))} short. Consider a lower price or waiting until your commitments are covered.`
  }

  if (result.status === 'WAIT') {
    return `Your overall spending amount can cover this purchase, but your category budget has only ${money(result.budgetRemaining)} remaining. Consider waiting or adjusting your category plan.`
  }

  if (result.status === 'REVIEW') {
    return `The first payment fits your current spending amount. Because this is recurring, remember that ${money(price)} may be committed again each month. Check whether future income can support it.`
  }

  return `This purchase fits your available spending amount. You would have ${money(result.remaining)} left after buying it. Keep your upcoming commitments in mind.`
}

function getAssistantReply(question, result, formData) {
  const q = question.toLowerCase()

  if (!result) {
    return 'Start by entering a purchase and evaluating it. I can then explain the result and help compare alternatives.'
  }

  if (
    q.includes('wait') ||
    q.includes('next month') ||
    q.includes('later')
  ) {
    return `Waiting gives you more time to protect your commitments and build your available spending amount. Your current assessment leaves ${money(result.remaining)} after this purchase. You can compare a different price in the scenario simulator.`
  }

  if (
    q.includes('cheaper') ||
    q.includes('reduce') ||
    q.includes('less')
  ) {
    return `Try the scenario controls to test a lower price. Every ₹100 reduction increases the amount left after purchase by ₹100. Your current estimated remainder is ${money(result.remaining)}.`
  }

  if (
    q.includes('budget') ||
    q.includes('category')
  ) {
    return result.budgetRemaining === null
      ? `There is no saved monthly budget for ${formData.category}. The assessment is currently based on your overall available spending amount.`
      : `Your ${formData.category} budget has ${money(result.budgetRemaining)} remaining before this purchase.`
  }

  if (
    q.includes('recurring') ||
    q.includes('subscription') ||
    q.includes('monthly')
  ) {
    return formData.recurring
      ? `This purchase is marked as recurring at ${money(formData.price)} per month. Make sure future monthly income can cover it as well.`
      : 'This purchase is currently marked as a one-time expense. If it repeats, enable the recurring option and evaluate the ongoing commitment.'
  }

  return getGuidance(result, Number(formData.price), formData.recurring)
}

function CanIAfford() {
  const { transactions = [], openingBalance = 0 } = useTransactions()

  const currentMonth = getCurrentMonth()

  const budgets = useMemo(
    () => readLocalStorage('paisapath_budgets', {}),
    [],
  )

  const savingsGoals = useMemo(
    () => readLocalStorage('paisapath_savings_goals', []),
    [],
  )

  const monthlyBudgets = budgets[currentMonth] || {}

  const recordedBalance = useMemo(() => {
    return transactions.reduce((balance, item) => {
      const amount = Number(item.amount) || 0
      return balance + (
        item.type === 'income' ? amount : -amount
      )
    }, Number(openingBalance) || 0)
  }, [transactions, openingBalance])

  const categorySpending = useMemo(() => {
    return transactions
      .filter(
        (item) =>
          item.type === 'expense' &&
          item.date?.startsWith(currentMonth),
      )
      .reduce((totals, item) => {
        totals[item.category] =
          (totals[item.category] || 0) +
          (Number(item.amount) || 0)

        return totals
      }, {})
  }, [transactions, currentMonth])

  const savedGoalsAmount = useMemo(() => {
    return savingsGoals.reduce(
      (total, goal) => total + (Number(goal.saved) || 0),
      0,
    )
  }, [savingsGoals])

  const [formData, setFormData] = useState({
    product: '',
    category: 'Shopping',
    price: '',
    essentialExpenses: '0',
    savingsCommitments: '0',
    recurring: false,
  })

  const [result, setResult] = useState(null)
  const [scenarioPrice, setScenarioPrice] = useState(0)
  const [chatOpen, setChatOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! I am Ask Paisa. Evaluate a purchase first, then ask me to explain the numbers or explore a different spending scenario.',
    },
  ])

  const hasBudget = Object.prototype.hasOwnProperty.call(
    monthlyBudgets,
    formData.category,
  )

  const categoryBudget = hasBudget
    ? Number(monthlyBudgets[formData.category]) || 0
    : 0

  const categorySpent = categorySpending[formData.category] || 0

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))

    setResult(null)
  }

  const handleEvaluate = (event) => {
    event.preventDefault()

    const values = [
      formData.price,
      formData.essentialExpenses,
      formData.savingsCommitments,
    ]

    if (
      values.some(
        (value) =>
          value === '' ||
          !Number.isFinite(Number(value)) ||
          Number(value) < 0,
      ) ||
      Number(formData.price) <= 0
    ) {
      return
    }

    const evaluation = assessPurchase({
      balance: recordedBalance,
      essentials: Number(formData.essentialExpenses),
      savings: Number(formData.savingsCommitments),
      price: Number(formData.price),
      categoryBudget,
      categorySpent,
      hasBudget,
      recurring: formData.recurring,
    })

    setResult(evaluation)
    setScenarioPrice(Number(formData.price))
  }

  const scenarioRemaining = result
    ? result.available - scenarioPrice
    : 0

  const statusConfig = {
    AFFORDABLE: {
      label: 'Within your limits',
      title: 'This purchase fits your current plan.',
      icon: '✓',
      className: 'studio-affordable',
    },
    REVIEW: {
      label: 'Review recurring cost',
      title: 'The first payment fits. Think about future months.',
      icon: '↻',
      className: 'studio-review',
    },
    WAIT: {
      label: 'Consider waiting',
      title: 'Your category budget needs attention.',
      icon: '!',
      className: 'studio-wait',
    },
    NOT_RECOMMENDED: {
      label: 'Outside your limits',
      title: 'This purchase stretches your available money.',
      icon: '×',
      className: 'studio-not-recommended',
    },
  }

  const handleAsk = (event) => {
    event.preventDefault()

    const trimmed = question.trim()
    if (!trimmed) return

    const reply = getAssistantReply(trimmed, result, formData)

    setMessages((previous) => [
      ...previous,
      { role: 'user', text: trimmed },
      { role: 'assistant', text: reply },
    ])

    setQuestion('')
  }

  const askPreset = (text) => {
    setQuestion(text)
    setChatOpen(true)
  }

  const status = result ? statusConfig[result.status] : null

  return (
    <main className="decision-studio">

      <header className="studio-header">
        <div>
          <span className="studio-eyebrow">PAISAPATH / SPENDING INTELLIGENCE</span>
          <h1>The Decision Studio<span>.</span></h1>
          <p>
            Before you spend, understand what that decision means
            for your money.
          </p>
        </div>

        <div className="studio-header-mark" aria-hidden="true">
          <span>₹</span>
        </div>
      </header>

      <section className="studio-financial-strip">
        <div className="studio-financial-intro">
          <span>YOUR FINANCIAL SNAPSHOT</span>
          <small>Based on your recorded app data</small>
        </div>

        <div className="studio-financial-stat">
          <span>Recorded balance</span>
          <strong>{money(recordedBalance)}</strong>
        </div>

        <div className="studio-financial-stat">
          <span>Saved towards goals</span>
          <strong>{money(savedGoalsAmount)}</strong>
        </div>

        <div className="studio-financial-stat">
          <span>Monthly budgets</span>
          <strong>{Object.keys(monthlyBudgets).length}</strong>
        </div>
      </section>

      <div className="studio-data-note">
        Your recorded balance is calculated from your opening balance and
        logged transactions. It may differ from your actual bank balance.
        Savings goal balances are shown separately and are not automatically
        deducted from your available amount.
      </div>

      <section className="studio-workspace">

        <div className="studio-main-column">

          <section className="studio-card studio-purchase-card">
            <div className="studio-card-heading">
              <div>
                <span className="studio-step">01 / THE DECISION</span>
                <h2>What are you thinking of buying?</h2>
                <p>Start with the purchase. We'll work through the numbers.</p>
              </div>
              <span className="studio-heading-icon">↗</span>
            </div>

            <form onSubmit={handleEvaluate} className="studio-form">

              <label className="studio-field studio-field-wide">
                <span>Purchase name</span>
                <input
                  name="product"
                  value={formData.product}
                  onChange={handleChange}
                  placeholder="e.g. Wireless headphones"
                  required
                />
              </label>

              <div className="studio-field-row">
                <label className="studio-field">
                  <span>Category</span>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="studio-field">
                  <span>Purchase price (₹)</span>
                  <input
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    required
                  />
                </label>
              </div>

              <label className="studio-recurring">
                <input
                  type="checkbox"
                  name="recurring"
                  checked={formData.recurring}
                  onChange={handleChange}
                />
                <span>
                  <strong>This is a recurring expense</strong>
                  <small>For subscriptions or repeated monthly payments</small>
                </span>
              </label>

              <div className="studio-commitments-heading">
                <span>02 / PROTECT YOUR PRIORITIES</span>
                <p>What still needs to be covered?</p>
              </div>

              <div className="studio-field-row">
                <label className="studio-field">
                  <span>Essential expenses (₹)</span>
                  <input
                    name="essentialExpenses"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.essentialExpenses}
                    onChange={handleChange}
                  />
                  <small>Expenses you still need to pay.</small>
                </label>

                <label className="studio-field">
                  <span>Additional savings (₹)</span>
                  <input
                    name="savingsCommitments"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.savingsCommitments}
                    onChange={handleChange}
                  />
                  <small>Money you intend to set aside.</small>
                </label>
              </div>

              <button type="submit" className="studio-evaluate-button">
                Evaluate my decision <span>→</span>
              </button>
            </form>
          </section>

          <section className="studio-card studio-scenario-card">
            <div className="studio-card-heading">
              <div>
                <span className="studio-step">03 / EXPLORE THE POSSIBILITIES</span>
                <h2>What if the price changed?</h2>
                <p>Test different prices without changing your original purchase.</p>
              </div>
              <span className="studio-heading-icon">⌁</span>
            </div>

            {!result ? (
              <div className="studio-empty-scenario">
                Evaluate a purchase first to unlock the scenario simulator.
              </div>
            ) : (
              <>
                <div className="studio-scenario-price">
                  <span>Alternative purchase price</span>
                  <strong>{money(scenarioPrice)}</strong>
                </div>

                <input
                  className="studio-price-slider"
                  type="range"
                  min="0"
                  max={Math.max(Number(formData.price) * 1.5, 100)}
                  step="1"
                  value={scenarioPrice}
                  onChange={(event) => setScenarioPrice(Number(event.target.value))}
                />

                <div className="studio-slider-labels">
                  <span>₹0</span>
                  <span>Higher price</span>
                </div>

                <div className="studio-scenario-presets">
                  {[10, 20, 30].map((discount) => (
                    <button
                      type="button"
                      key={discount}
                      onClick={() =>
                        setScenarioPrice(
                          Math.round(Number(formData.price) * (1 - discount / 100)),
                        )
                      }
                    >
                      {discount}% lower
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setScenarioPrice(Number(formData.price))}
                  >
                    Original price
                  </button>
                </div>

                <div className="studio-scenario-result">
                  <div>
                    <span>Money left after this scenario</span>
                    <strong className={scenarioRemaining < 0 ? 'studio-negative' : ''}>
                      {money(scenarioRemaining)}
                    </strong>
                  </div>
                  <div>
                    <span>Difference from original</span>
                    <strong>
                      {money(Number(formData.price) - scenarioPrice)}
                    </strong>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>

        <aside className="studio-side-column">

          <section className="studio-card studio-verdict-card">
            <span className="studio-step">04 / YOUR ASSESSMENT</span>
            <h2>The verdict</h2>

            {!result ? (
              <div className="studio-verdict-empty">
                <span className="studio-verdict-symbol">₹</span>
                <h3>Your decision starts here.</h3>
                <p>Complete the purchase details to see the financial impact.</p>
              </div>
            ) : (
              <div className={`studio-verdict ${status.className}`}>
                <div className="studio-verdict-symbol">{status.icon}</div>
                <span className="studio-verdict-label">{status.label}</span>
                <h3>{status.title}</h3>
                <p>{getGuidance(result, Number(formData.price), formData.recurring)}</p>

                <div className="studio-verdict-numbers">
                  <div>
                    <span>Available after commitments</span>
                    <strong>{money(result.available)}</strong>
                  </div>
                  <div>
                    <span>After this purchase</span>
                    <strong className={result.remaining < 0 ? 'studio-negative' : ''}>
                      {money(result.remaining)}
                    </strong>
                  </div>
                </div>

                {result.budgetRemaining !== null && (
                  <div className="studio-budget-check">
                    <span>CATEGORY BUDGET / {formData.category.toUpperCase()}</span>
                    <div>
                      <span>Budget remaining before purchase</span>
                      <strong>{money(result.budgetRemaining)}</strong>
                    </div>
                    <div>
                      <span>Already spent this month</span>
                      <strong>{money(categorySpent)}</strong>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="studio-card studio-ask-card">
            <div className="studio-ask-title">
              <span className="studio-ask-icon">✳</span>
              <div>
                <span>YOUR MONEY COMPANION</span>
                <h2>Ask Paisa</h2>
              </div>
            </div>

            <p>
              Have a question about your spending decision?
              Let's break it down.
            </p>

            <div className="studio-ask-prompts">
              <button type="button" onClick={() => askPreset('What if I wait until next month?')}>
                What if I wait?
              </button>
              <button type="button" onClick={() => askPreset('Can I find a cheaper option?')}>
                Find a cheaper option
              </button>
              <button type="button" onClick={() => askPreset('Explain my category budget.')}>
                Explain my budget
              </button>
            </div>

            <button
              type="button"
              className="studio-open-chat"
              onClick={() => setChatOpen(true)}
            >
              Open Ask Paisa <span>↗</span>
            </button>

            <small className="studio-assistant-disclaimer">
              Guided prototype · AI connection not yet enabled
            </small>
          </section>
        </aside>
      </section>

      <footer className="studio-footer">
        <span>PAISAPATH / MAKE EVERY DECISION COUNT.</span>
        <span>Calculations use recorded app data, not live bank information.</span>
      </footer>

      {chatOpen && (
        <div className="studio-chat-overlay" onMouseDown={() => setChatOpen(false)}>
          <section
            className="studio-chat-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Ask Paisa assistant"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="studio-chat-header">
              <div>
                <span className="studio-ask-icon">✳</span>
                <div>
                  <strong>Ask Paisa</strong>
                  <small>Spending decision companion</small>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close chat"
                onClick={() => setChatOpen(false)}
              >
                ×
              </button>
            </header>

            <div className="studio-chat-disclaimer">
              Guided prototype. Responses use your current assessment;
              no external AI service is connected yet.
            </div>

            <div className="studio-chat-messages">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`studio-chat-message ${message.role === 'user' ? 'user-message' : 'assistant-message'}`}
                >
                  {message.text}
                </div>
              ))}
            </div>

            <form className="studio-chat-input" onSubmit={handleAsk}>
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask about your purchase..."
                aria-label="Your question"
              />
              <button type="submit" disabled={!question.trim()}>
                Send →
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}

export default CanIAfford
