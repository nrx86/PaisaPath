
import { useEffect, useState } from 'react'

function SavingsGoals() {
  const [goals, setGoals] = useState(() => {
    try {
      const saved = localStorage.getItem('paisapath_savings_goals')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [showForm, setShowForm] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    target: '',
    saved: '',
    deadline: '',
  })

  // Contribution form state
  const [activeGoalId, setActiveGoalId] = useState(null)
  const [contributionAmount, setContributionAmount] = useState('')
  const [contributionError, setContributionError] = useState('')

  useEffect(() => {
    localStorage.setItem('paisapath_savings_goals', JSON.stringify(goals))
  }, [goals])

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

    const target = Number(formData.target)
    const saved = Number(formData.saved || 0)
    const title = formData.title.trim()

    if (
      !title ||
      !Number.isFinite(target) ||
      !Number.isFinite(saved) ||
      target <= 0 ||
      saved < 0 ||
      saved > target
    ) return

    const newGoal = {
      id: Date.now(),
      title,
      target,
      saved,
      deadline: formData.deadline,
    }

    setGoals((previous) => [...previous, newGoal])

    setFormData({
      title: '',
      target: '',
      saved: '',
      deadline: '',
    })

    setShowForm(false)
  }

  const handleContributionSubmit = (event, id) => {
    event.preventDefault()

    const amount = Number(contributionAmount)
    const goal = goals.find((item) => item.id === id)

    if (!goal || !Number.isFinite(amount) || amount <= 0) {
      setContributionError('Enter a valid positive contribution amount.')
      return
    }

    const remaining = goal.target - goal.saved

    if (amount > remaining) {
      setContributionError(
        `Your contribution cannot exceed ${formatCurrency(remaining)}.`
      )
      return
    }

    setGoals((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              saved: item.saved + amount,
            }
          : item
      )
    )

    setActiveGoalId(null)
    setContributionAmount('')
    setContributionError('')
  }

  const openContributionForm = (id) => {
    setActiveGoalId(id)
    setContributionAmount('')
    setContributionError('')
  }

  const closeContributionForm = () => {
    setActiveGoalId(null)
    setContributionAmount('')
    setContributionError('')
  }

  const totalTarget = goals.reduce(
    (total, goal) => total + goal.target, 0
  )

  const totalSaved = goals.reduce(
    (total, goal) => total + goal.saved, 0
  )

  const completedGoals = goals.filter(
    (goal) => goal.saved >= goal.target
  ).length

  return (
    <div className="savings-page">
      <div className="transactions-heading">
        <div>
          <h2>Save towards what matters.</h2>
          <p>Set goals, track contributions and celebrate progress.</p>
        </div>

        <button
          type="button"
          className="add-transaction-button"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : '+ Create Goal'}
        </button>
      </div>

      <section className="transaction-summary">
        <div className="transaction-stat">
          <span>Total target</span>
          <strong>{formatCurrency(totalTarget)}</strong>
        </div>

        <div className="transaction-stat">
          <span>Total saved</span>
          <strong className="income">
            {formatCurrency(totalSaved)}
          </strong>
        </div>

        <div className="transaction-stat">
          <span>Goals completed</span>
          <strong>{completedGoals} / {goals.length}</strong>
        </div>
      </section>

      {showForm && (
        <form className="transaction-form" onSubmit={handleSubmit}>
          <h3>Create a savings goal</h3>

          <label>
            Goal name
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. New headphones"
              required
            />
          </label>

          <label>
            Target amount (₹)
            <input
              name="target"
              type="number"
              min="0.01"
              step="0.01"
              value={formData.target}
              onChange={handleChange}
              placeholder="Enter target amount"
              required
            />
          </label>

          <label>
            Already saved (₹)
            <input
              name="saved"
              type="number"
              min="0"
              step="0.01"
              value={formData.saved}
              onChange={handleChange}
              placeholder="0"
            />
          </label>

          <label>
            Target date
            <input
              name="deadline"
              type="date"
              value={formData.deadline}
              onChange={handleChange}
            />
          </label>

          <button type="submit" className="add-transaction-button">
            Save Goal
          </button>
        </form>
      )}

      <section className="transactions-table-panel">
        <h3>Your savings goals</h3>

        {goals.length === 0 ? (
          <p className="empty-transactions">
            No savings goals yet. Create your first goal!
          </p>
        ) : (
          <div className="budget-list">
            {goals.map((goal) => {
              const percentage = (goal.saved / goal.target) * 100
              const remaining = goal.target - goal.saved
              const completed = remaining === 0

              return (
                <div className="budget-item" key={goal.id}>
                  <div className="budget-item-heading">
                    <strong>{goal.title}</strong>
                    <span>
                      {formatCurrency(goal.saved)} / {formatCurrency(goal.target)}
                    </span>
                  </div>

                  <div className="category-track">
                    <div
                      className="category-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="budget-item-footer">
                    <span>
                      {percentage.toFixed(0)}% completed
                      {goal.deadline ? ` · Target: ${goal.deadline}` : ''}
                    </span>

                    <strong className={completed ? 'income' : ''}>
                      {completed
                        ? 'Goal achieved!'
                        : `${formatCurrency(remaining)} to go`}
                    </strong>
                  </div>

                  {!completed && (
                    <>
                      {activeGoalId === goal.id ? (
                        <form
                          className="transaction-form"
                          onSubmit={(event) =>
                            handleContributionSubmit(event, goal.id)
                          }
                        >
                          <label>
                            Contribution amount (₹)
                            <input
                              type="number"
                              min="0.01"
                              step="0.01"
                              max={remaining}
                              value={contributionAmount}
                              onChange={(event) => {
                                setContributionAmount(event.target.value)
                                setContributionError('')
                              }}
                              placeholder="Enter amount"
                              required
                            />
                          </label>

                          {contributionError && (
                            <p role="alert">{contributionError}</p>
                          )}

                          <button
                            type="submit"
                            className="add-transaction-button"
                          >
                            Save Contribution
                          </button>

                          <button
                            type="button"
                            className="cancel-contribution-button"
                            onClick={closeContributionForm}
                          >
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          className="add-transaction-button"
                          onClick={() => openContributionForm(goal.id)}
                        >
                          + Add Contribution
                        </button>
                      )}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default SavingsGoals
