
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useTransactions } from '../context/TransactionContext'
import { useBudgets } from '../context/BudgetContext'

const categories = [
  'Food',
  'Travel',
  'Shopping',
  'Education',
  'Entertainment',
  'Health',
  'Other',
]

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

function getToday() {
  const date = new Date()
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function getCommitmentStatus(dueDate) {
  const today = new Date(`${getToday()}T00:00:00`)
  const due = new Date(`${dueDate}T00:00:00`)
  const difference = Math.round((due - today) / 86400000)

  if (Number.isNaN(difference)) return 'Date unavailable'
  if (difference < 0) return 'Overdue'
  if (difference === 0) return 'Due today'
  if (difference <= 7) return 'Due soon'
  return 'Upcoming'
}

function advanceMonthlyDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)
  const nextMonth = new Date(year, month, 1)
  const lastDay = new Date(
    nextMonth.getFullYear(),
    nextMonth.getMonth() + 1,
    0,
  ).getDate()

  return [
    nextMonth.getFullYear(),
    String(nextMonth.getMonth() + 1).padStart(2, '0'),
    String(Math.min(day, lastDay)).padStart(2, '0'),
  ].join('-')
}

function mapCommitment(item) {
  return {
    id: item.id,
    title: item.title,
    amount: Number(item.amount),
    category: item.category,
    dueDate: item.due_date,
    frequency: item.recurrence === 'monthly' ? 'monthly' : 'once',
    status: item.status === 'paid' ? 'paid' : 'unpaid',
  }
}

function getCommitmentPayload(formData) {
  return {
    title: formData.title.trim(),
    amount: Number(formData.amount),
    category: formData.category,
    due_date: formData.dueDate,
    recurrence: formData.frequency === 'monthly' ? 'monthly' : 'one_time',
    status: 'upcoming',
  }
}

function assessPurchase({
  balance,
  essentials,
  savings,
  commitments,
  price,
  categoryBudget,
  categorySpent,
  hasBudget,
  recurring,
}) {
  const available = balance - essentials - savings - commitments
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
  } else if (recurring) {
    status = 'REVIEW'
  }

  const monthlyCost = recurring ? price : 0

  return {
    status,
    available,
    remaining,
    commitments,
    budgetRemaining,
    monthlyCost,
    threeMonthCommitment: monthlyCost * 3,
    futureCommitment: monthlyCost * 2,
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

  if (q.includes('budget') || q.includes('category')) {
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
  const {
    transactions = [],
    openingBalance = 0,
    addTransaction,
    deleteTransaction,
  } = useTransactions()

  const {
    budgets = {},
    loading: budgetsLoading,
    error: budgetsError,
  } = useBudgets()

  const [userId, setUserId] = useState(null)

  const [savingsGoals, setSavingsGoals] = useState([])
  const [savingsLoading, setSavingsLoading] = useState(true)
  const [savingsError, setSavingsError] = useState('')

  const [commitments, setCommitments] = useState([])
  const [commitmentsLoading, setCommitmentsLoading] = useState(true)
  const [commitmentsError, setCommitmentsError] = useState('')
  const [savingCommitment, setSavingCommitment] = useState(false)
  const [processingPaymentId, setProcessingPaymentId] = useState(null)

  const [commitmentForm, setCommitmentForm] = useState({
    title: '',
    amount: '',
    category: 'Education',
    dueDate: getToday(),
    frequency: 'once',
  })

  const [editingCommitmentId, setEditingCommitmentId] = useState(null)

  const currentMonth = getCurrentMonth()

  // Identify the authenticated user.
  useEffect(() => {
    let active = true

    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser()

      if (!active) return

      if (error) {
        setCommitmentsError(error.message)
        setSavingsError(error.message)
        setCommitmentsLoading(false)
        setSavingsLoading(false)
        return
      }

      if (!data.user) {
        setCommitmentsError('Please sign in to view your commitments.')
        setSavingsError('Please sign in to view your savings goals.')
        setCommitmentsLoading(false)
        setSavingsLoading(false)
        return
      }

      setUserId(data.user.id)
    }

    loadUser()

    return () => {
      active = false
    }
  }, [])

  // Load savings goals from Supabase.
  useEffect(() => {
    if (!userId) return

    let active = true

    const loadSavingsGoals = async () => {
      setSavingsLoading(true)
      setSavingsError('')

      try {
        const { data, error } = await supabase
          .from('savings_goals')
          .select('id, title, target_amount, saved_amount, deadline')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })

        if (error) throw error

        if (active) {
          setSavingsGoals((data || []).map((goal) => ({
            id: goal.id,
            title: goal.title,
            target: Number(goal.target_amount),
            saved: Number(goal.saved_amount),
            deadline: goal.deadline || '',
          })))
        }
      } catch (error) {
        if (active) {
          setSavingsError(error.message || 'Unable to load savings goals.')
        }
      } finally {
        if (active) setSavingsLoading(false)
      }
    }

    loadSavingsGoals()

    return () => {
      active = false
    }
  }, [userId])

  // Load this user's commitments from Supabase.
  useEffect(() => {
    if (!userId) return

    let active = true

    const loadCommitments = async () => {
      setCommitmentsLoading(true)
      setCommitmentsError('')

      try {
        const { data, error } = await supabase
          .from('commitments')
          .select('*')
          .eq('user_id', userId)
          .order('due_date', { ascending: true })

        if (error) throw error

        if (active) {
          setCommitments((data || []).map(mapCommitment))
        }
      } catch (error) {
        if (active) {
          setCommitmentsError(error.message || 'Unable to load commitments.')
        }
      } finally {
        if (active) setCommitmentsLoading(false)
      }
    }

    loadCommitments()

    return () => {
      active = false
    }
  }, [userId])

  const monthlyBudgets = budgets[currentMonth] || {}

  const recordedBalance = useMemo(() => {
    return transactions.reduce((balance, item) => {
      const amount = Number(item.amount) || 0

      if (item.type === 'income') return balance + amount
      if (item.type === 'expense') return balance - amount

      return balance
    }, Number(openingBalance) || 0)
  }, [transactions, openingBalance])

  const outstandingCommitments = useMemo(
    () => commitments.filter((item) => item.status === 'unpaid'),
    [commitments],
  )

  const totalOutstanding = useMemo(
    () => outstandingCommitments.reduce(
      (total, item) => total + (Number(item.amount) || 0),
      0,
    ),
    [outstandingCommitments],
  )

  const dueThisWeek = useMemo(() => {
    const today = new Date(`${getToday()}T00:00:00`)

    return outstandingCommitments
      .filter((item) => {
        const due = new Date(`${item.dueDate}T00:00:00`)
        const difference = Math.round((due - today) / 86400000)
        return difference >= 0 && difference <= 7
      })
      .reduce((total, item) => total + (Number(item.amount) || 0), 0)
  }, [outstandingCommitments])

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

  const savingsSummary = useMemo(() => {
    const totalSaved = savingsGoals.reduce(
      (total, goal) => total + (Number(goal.saved) || 0),
      0,
    )

    const totalTarget = savingsGoals.reduce(
      (total, goal) => total + (Number(goal.target) || 0),
      0,
    )

    const remainingTarget = Math.max(totalTarget - totalSaved, 0)

    const progress = totalTarget > 0
      ? Math.min((totalSaved / totalTarget) * 100, 100)
      : 0

    return {
      totalSaved,
      totalTarget,
      remainingTarget,
      progress,
      goalCount: savingsGoals.length,
      goals: savingsGoals,
    }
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

  const resetCommitmentForm = () => {
    setCommitmentForm({
      title: '',
      amount: '',
      category: 'Education',
      dueDate: getToday(),
      frequency: 'once',
    })
    setEditingCommitmentId(null)
  }

  const handleCommitmentChange = (event) => {
    const { name, value } = event.target

    setCommitmentForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Create or update a commitment.
  const saveCommitment = async (event) => {
    event.preventDefault()

    if (!userId || savingCommitment) return

    const amount = Number(commitmentForm.amount)

    if (
      !commitmentForm.title.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !commitmentForm.dueDate
    ) return

    setSavingCommitment(true)
    setCommitmentsError('')

    try {
      const payload = getCommitmentPayload(commitmentForm)

      if (editingCommitmentId !== null) {
        const { data, error } = await supabase
          .from('commitments')
          .update(payload)
          .eq('id', editingCommitmentId)
          .eq('user_id', userId)
          .select()
          .single()

        if (error) throw error

        setCommitments((previous) =>
          previous.map((item) =>
            item.id === editingCommitmentId
              ? mapCommitment(data)
              : item
          )
        )
      } else {
        const { data, error } = await supabase
          .from('commitments')
          .insert({
            ...payload,
            user_id: userId,
          })
          .select()
          .single()

        if (error) throw error

        setCommitments((previous) => [
          ...previous,
          mapCommitment(data),
        ])
      }

      resetCommitmentForm()
      setResult(null)
    } catch (error) {
      setCommitmentsError(error.message || 'Unable to save commitment.')
    } finally {
      setSavingCommitment(false)
    }
  }

  const editCommitment = (item) => {
    setCommitmentForm({
      title: item.title,
      amount: String(item.amount),
      category: item.category,
      dueDate: item.dueDate,
      frequency: item.frequency,
    })

    setEditingCommitmentId(item.id)

    document.getElementById('studio-commitment-form')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  // Delete a commitment.
  const deleteCommitment = async (id) => {
    if (!userId) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this commitment?'
    )

    if (!confirmed) return

    setCommitmentsError('')

    try {
      const { error } = await supabase
        .from('commitments')
        .delete()
        .eq('id', id)
        .eq('user_id', userId)

      if (error) throw error

      setCommitments((previous) =>
        previous.filter((item) => item.id !== id)
      )

      if (editingCommitmentId === id) resetCommitmentForm()

      setResult(null)
    } catch (error) {
      setCommitmentsError(error.message || 'Unable to delete commitment.')
    }
  }

  // Mark a commitment paid.
  const markCommitmentPaid = async (id, recordExpense) => {
    if (!userId || processingPaymentId !== null) return

    const item = commitments.find((entry) => entry.id === id)

    if (!item || item.status !== 'unpaid') return

    setProcessingPaymentId(id)
    setCommitmentsError('')

    let insertedTransaction = null

    try {
      // Record the expense first, only when explicitly requested.
      if (recordExpense) {
        insertedTransaction = await addTransaction({
          title: item.title,
          category: item.category,
          amount: Number(item.amount),
          type: 'expense',
          date: getToday(),
        })
      }

      const updates = item.frequency === 'monthly'
        ? {
            due_date: advanceMonthlyDate(item.dueDate),
            status: 'upcoming',
          }
        : {
            status: 'paid',
          }

      const { data, error } = await supabase
        .from('commitments')
        .update(updates)
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single()

      if (error) throw error

      setCommitments((previous) =>
        previous.map((entry) =>
          entry.id === id ? mapCommitment(data) : entry
        )
      )

      setResult(null)
    } catch (error) {
      // Best-effort rollback if transaction creation succeeded
      // but the commitment update failed.
      if (insertedTransaction?.id) {
        try {
          await deleteTransaction(insertedTransaction.id)
        } catch (rollbackError) {
          console.error(
            'Commitment rollback failed. Please check transactions manually:',
            rollbackError,
          )
        }
      }

      setCommitmentsError(
        error.message || 'Unable to update payment status.'
      )
    } finally {
      setProcessingPaymentId(null)
    }
  }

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
    ) return

    const evaluation = assessPurchase({
      balance: recordedBalance,
      essentials: Number(formData.essentialExpenses),
      savings: Number(formData.savingsCommitments),
      commitments: totalOutstanding,
      price: Number(formData.price),
      categoryBudget,
      categorySpent,
      hasBudget,
      recurring: formData.recurring,
    })

    setResult(evaluation)
    setScenarioPrice(Number(formData.price))
  }

  const scenarioAssessment = result
    ? assessPurchase({
        balance: recordedBalance,
        essentials: Number(formData.essentialExpenses),
        savings: Number(formData.savingsCommitments),
        commitments: totalOutstanding,
        price: scenarioPrice,
        categoryBudget,
        categorySpent,
        hasBudget,
        recurring: formData.recurring,
      })
    : null

  const scenarioRemaining = scenarioAssessment
    ? scenarioAssessment.remaining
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

  const status = scenarioAssessment
    ? statusConfig[scenarioAssessment.status]
    : null

  return (
    <main className="decision-studio">

      {(budgetsLoading || savingsLoading || commitmentsLoading) && (
        <div className="studio-data-note" role="status">
          Loading your financial data...
        </div>
      )}

      {budgetsError && (
        <div className="studio-data-note" role="alert">
          Your budgets could not be loaded: {budgetsError}
        </div>
      )}

      {savingsError && (
        <div className="studio-data-note" role="alert">
          Your savings goals could not be loaded: {savingsError}
        </div>
      )}

      {commitmentsError && (
        <div className="studio-data-note" role="alert">
          Commitments: {commitmentsError}
        </div>
      )}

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
          <strong>{money(savingsSummary.totalSaved)}</strong>
        </div>

        <div className="studio-financial-stat">
          <span>Monthly budgets</span>
          <strong>{Object.keys(monthlyBudgets).length}</strong>
        </div>

        <div className="studio-financial-stat">
          <span>Unpaid commitments</span>
          <strong>{money(totalOutstanding)}</strong>
        </div>
      </section>

      <div className="studio-data-note">
        Your recorded balance is calculated from your opening balance and
        logged transactions. It may differ from your actual bank balance.
        Savings goal balances are shown separately and are not automatically
        deducted. Unpaid commitments are reserved before a purchase is assessed.
      </div>

      <section className="studio-card studio-savings-overview">
        <div className="studio-card-heading">
          <div>
            <span className="studio-step">YOUR FINANCIAL PRIORITIES</span>
            <h2>Savings goals</h2>
            <p>
              Track your progress without deducting it again
              from your recorded balance.
            </p>
          </div>
          <span className="studio-heading-icon">↗</span>
        </div>

        {savingsLoading ? (
          <div className="studio-savings-empty">
            <h3>Loading savings goals...</h3>
          </div>
        ) : savingsError ? (
          <div className="studio-savings-empty" role="alert">
            <h3>Unable to load savings goals</h3>
            <p>{savingsError}</p>
          </div>
        ) : savingsSummary.goalCount === 0 ? (
          <div className="studio-savings-empty">
            <h3>No savings goals yet</h3>
            <p>
              Create a goal in Savings Goals to see your progress here.
            </p>
          </div>
        ) : (
          <>
            <div className="studio-savings-stats">
              <div>
                <span>Total saved</span>
                <strong>{money(savingsSummary.totalSaved)}</strong>
              </div>
              <div>
                <span>Total target</span>
                <strong>{money(savingsSummary.totalTarget)}</strong>
              </div>
              <div>
                <span>Remaining target</span>
                <strong>{money(savingsSummary.remainingTarget)}</strong>
              </div>
              <div>
                <span>Goals</span>
                <strong>{savingsSummary.goalCount}</strong>
              </div>
            </div>

            <div className="studio-savings-progress">
              <div className="studio-savings-progress-heading">
                <span>Overall progress</span>
                <strong>{savingsSummary.progress.toFixed(1)}%</strong>
              </div>

              <div
                className="studio-savings-progress-track"
                role="progressbar"
                aria-valuenow={savingsSummary.progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Overall savings goal progress"
              >
                <div
                  className="studio-savings-progress-fill"
                  style={{ width: `${savingsSummary.progress}%` }}
                />
              </div>
            </div>

            <div className="studio-savings-goals-list">
              {savingsSummary.goals.map((goal) => {
                const saved = Number(goal.saved) || 0
                const target = Number(goal.target) || 0
                const progress = target > 0
                  ? Math.min((saved / target) * 100, 100)
                  : 0

                return (
                  <div className="studio-savings-goal" key={goal.id}>
                    <div className="studio-savings-goal-heading">
                      <strong>{goal.title}</strong>
                      <span>{progress.toFixed(1)}%</span>
                    </div>

                    <div className="studio-savings-progress-track">
                      <div
                        className="studio-savings-progress-fill"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="studio-savings-goal-amounts">
                      <span>{money(saved)} saved</span>
                      <span>Target: {money(target)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </section>

      <section className="studio-card studio-upcoming-card">
        <div className="studio-card-heading">
          <div>
            <span className="studio-step">YOUR FINANCIAL OBLIGATIONS</span>
            <h2>Upcoming commitments</h2>
            <p>Keep track of money you've already promised to spend.</p>
          </div>
          <span className="studio-heading-icon">↗</span>
        </div>

        <div className="studio-commitment-stats">
          <div>
            <span>Outstanding</span>
            <strong>{money(totalOutstanding)}</strong>
          </div>
          <div>
            <span>Due within 7 days</span>
            <strong>{money(dueThisWeek)}</strong>
          </div>
          <div>
            <span>Unpaid items</span>
            <strong>{outstandingCommitments.length}</strong>
          </div>
        </div>

        <form
          id="studio-commitment-form"
          className="studio-form studio-commitment-form"
          onSubmit={saveCommitment}
        >
          <label className="studio-field studio-field-wide">
            <span>Commitment name</span>
            <input
              name="title"
              value={commitmentForm.title}
              onChange={handleCommitmentChange}
              placeholder="e.g. Hostel fee"
              required
            />
          </label>

          <div className="studio-field-row">
            <label className="studio-field">
              <span>Amount (₹)</span>
              <input
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                value={commitmentForm.amount}
                onChange={handleCommitmentChange}
                placeholder="0.00"
                required
              />
            </label>

            <label className="studio-field">
              <span>Category</span>
              <select
                name="category"
                value={commitmentForm.category}
                onChange={handleCommitmentChange}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="studio-field-row">
            <label className="studio-field">
              <span>Due date</span>
              <input
                name="dueDate"
                type="date"
                value={commitmentForm.dueDate}
                onChange={handleCommitmentChange}
                required
              />
              <small>Past dates are allowed for overdue bills.</small>
            </label>

            <label className="studio-field">
              <span>Frequency</span>
              <select
                name="frequency"
                value={commitmentForm.frequency}
                onChange={handleCommitmentChange}
              >
                <option value="once">One-time</option>
                <option value="monthly">Monthly</option>
              </select>
            </label>
          </div>

          <button
            type="submit"
            className="studio-evaluate-button"
            disabled={savingCommitment || !userId}
          >
            {savingCommitment
              ? 'Saving...'
              : editingCommitmentId !== null
                ? 'Update commitment'
                : 'Add commitment'}
            <span>→</span>
          </button>

          {editingCommitmentId !== null && (
            <button type="button" onClick={resetCommitmentForm}>
              Cancel editing
            </button>
          )}
        </form>

        <div className="studio-commitment-list">
          {commitmentsLoading ? (
            <p>Loading commitments...</p>
          ) : commitments.length === 0 ? (
            <p>No commitments added yet. Add a bill or payment above.</p>
          ) : (
            commitments.map((item) => {
              const status = item.status === 'paid'
                ? 'Paid'
                : getCommitmentStatus(item.dueDate)

              const isProcessing = processingPaymentId === item.id

              return (
                <article className="studio-commitment-item" key={item.id}>
                  <div className="studio-commitment-item-top">
                    <div>
                      <strong>{item.title}</strong>
                      <span>
                        {item.category} · {item.frequency === 'monthly' ? 'Monthly' : 'One-time'}
                      </span>
                    </div>
                    <strong>{money(item.amount)}</strong>
                  </div>

                  <div className="studio-commitment-item-bottom">
                    <span>
                      {item.status === 'paid'
                        ? 'Paid'
                        : `${status} · ${item.dueDate}`}
                    </span>

                    <div className="studio-commitment-actions">
                      {item.status === 'unpaid' && (
                        <>
                          <button
                            type="button"
                            disabled={isProcessing || processingPaymentId !== null}
                            onClick={() => markCommitmentPaid(item.id, true)}
                          >
                            {isProcessing ? 'Processing...' : 'Paid + record'}
                          </button>

                          <button
                            type="button"
                            disabled={isProcessing || processingPaymentId !== null}
                            onClick={() => markCommitmentPaid(item.id, false)}
                          >
                            Already recorded
                          </button>

                          <button
                            type="button"
                            onClick={() => editCommitment(item)}
                            disabled={processingPaymentId !== null}
                          >
                            Edit
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteCommitment(item.id)}
                        disabled={processingPaymentId !== null}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              )
            })
          )}
        </div>
      </section>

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
                  <small>
                    Extra money you still plan to set aside for this decision.
                    Existing goal progress is shown separately above.
                  </small>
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
                  onChange={(event) =>
                    setScenarioPrice(Number(event.target.value))
                  }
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
                <p>
                  {getGuidance(
                    scenarioAssessment,
                    scenarioPrice,
                    formData.recurring,
                  )}
                </p>

                {formData.recurring && (
                  <div className="studio-budget-check">
                    <span>RECURRING COMMITMENT / 3 MONTHS</span>

                    <div>
                      <span>First payment</span>
                      <strong>{money(scenarioPrice)}</strong>
                    </div>

                    <div>
                      <span>Next 2 months</span>
                      <strong>{money(scenarioAssessment.futureCommitment)}</strong>
                    </div>

                    <div>
                      <span>Total 3-month commitment</span>
                      <strong>{money(scenarioAssessment.threeMonthCommitment)}</strong>
                    </div>
                  </div>
                )}

                <div className="studio-verdict-numbers">
                  <div>
                    <span>Available after commitments</span>
                    <strong>{money(scenarioAssessment.available)}</strong>
                  </div>

                  <div>
                    <span>After this purchase</span>
                    <strong className={scenarioRemaining < 0 ? 'studio-negative' : ''}>
                      {money(scenarioRemaining)}
                    </strong>
                  </div>
                </div>

                {scenarioAssessment.budgetRemaining !== null && (
                  <div className="studio-budget-check">
                    <span>CATEGORY BUDGET / {formData.category.toUpperCase()}</span>

                    <div>
                      <span>Budget remaining before purchase</span>
                      <strong>{money(scenarioAssessment.budgetRemaining)}</strong>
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
              <button
                type="button"
                onClick={() => askPreset('What if I wait until next month?')}
              >
                What if I wait?
              </button>

              <button
                type="button"
                onClick={() => askPreset('Can I find a cheaper option?')}
              >
                Find a cheaper option
              </button>

              <button
                type="button"
                onClick={() => askPreset('Explain my category budget.')}
              >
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
        <div
          className="studio-chat-overlay"
          onMouseDown={() => setChatOpen(false)}
        >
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
                  className={`studio-chat-message ${
                    message.role === 'user'
                      ? 'user-message'
                      : 'assistant-message'
                  }`}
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
