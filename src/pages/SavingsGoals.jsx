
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

    if (
      !Number.isFinite(target) ||
      !Number.isFinite(saved) ||
      target <= 0 ||
      saved < 0 ||
      saved > target
    ) return

    const newGoal = {
      id: Date.now(),
      title: formData.title.trim(),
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

  const handleContribution = (id) => {
    const amountInput = window.prompt('Enter contribution amount (₹):')
    if (amountInput === null || amountInput.trim() === '') return

    const amount = Number(amountInput)

    if (!Number.isFinite(amount) || amount <= 0) {
      window.alert('Please enter a valid positive amount.')
      return
    }

    setGoals((previous) =>
      previous.map((goal) =>
        goal.id === id
          ? {
              ...goal,
              saved: Math.min(goal.saved + amount, goal.target),
            }
          : goal
      )
    )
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
                    <button
                      className="add-transaction-button"
                      onClick={() => handleContribution(goal.id)}
                    >
                      + Add Contribution
                    </button>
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
