
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

function SavingsGoals() {
  const [goals, setGoals] = useState([])
  const [userId, setUserId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    target: '',
    saved: '',
    deadline: '',
  })

  const [activeGoalId, setActiveGoalId] = useState(null)
  const [contributionAmount, setContributionAmount] = useState('')
  const [contributionError, setContributionError] = useState('')
  const [contributing, setContributing] = useState(false)

  // Load the signed-in user and their savings goals.
  useEffect(() => {
    let cancelled = false

    const loadGoals = async () => {
      setLoading(true)
      setPageError('')

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser()

        if (authError) throw authError
        if (!user) throw new Error('Please sign in to view your savings goals.')

        if (cancelled) return

        setUserId(user.id)

        const { data, error } = await supabase
          .from('savings_goals')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) throw error

        if (!cancelled) {
          setGoals(
            (data || []).map((goal) => ({
              id: goal.id,
              title: goal.title,
              target: Number(goal.target_amount),
              saved: Number(goal.saved_amount),
              deadline: goal.deadline || '',
            }))
          )
        }
      } catch (error) {
        if (!cancelled) {
          setPageError(error.message || 'Unable to load savings goals.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadGoals()

    return () => {
      cancelled = true
    }
  }, [])

  const formatCurrency = (amount) =>
    `₹${Number(amount).toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    })}`

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setFormError('')
  }

  // Create a savings goal in Supabase.
  const handleSubmit = async (event) => {
    event.preventDefault()

    const target = Number(formData.target)
    const saved = Number(formData.saved || 0)
    const title = formData.title.trim()

    if (
      !userId ||
      !title ||
      !Number.isFinite(target) ||
      !Number.isFinite(saved) ||
      target <= 0 ||
      saved < 0 ||
      saved > target
    ) {
      setFormError(
        'Enter a valid goal name and amounts. Initial savings cannot exceed the target.'
      )
      return
    }

    setSaving(true)
    setFormError('')

    try {
      const { data, error } = await supabase
        .from('savings_goals')
        .insert({
          user_id: userId,
          title,
          target_amount: target,
          saved_amount: saved,
          deadline: formData.deadline || null,
        })
        .select()
        .single()

      if (error) throw error

      const newGoal = {
        id: data.id,
        title: data.title,
        target: Number(data.target_amount),
        saved: Number(data.saved_amount),
        deadline: data.deadline || '',
      }

      setGoals((previous) => [newGoal, ...previous])

      setFormData({
        title: '',
        target: '',
        saved: '',
        deadline: '',
      })

      setShowForm(false)
    } catch (error) {
      setFormError(error.message || 'Unable to create savings goal.')
    } finally {
      setSaving(false)
    }
  }

  // Delete a savings goal after confirmation.
  const handleDeleteGoal = async (id, title) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${title}"? This action cannot be undone.`
    )

    if (!confirmed || !userId) return

    try {
      const { error } = await supabase
        .from('savings_goals')
        .delete()
        .eq('id', id)
        .eq('user_id', userId)

      if (error) throw error

      setGoals((previous) =>
        previous.filter((goal) => goal.id !== id)
      )

      if (activeGoalId === id) {
        setActiveGoalId(null)
        setContributionAmount('')
        setContributionError('')
      }
    } catch (error) {
      window.alert(error.message || 'Unable to delete this savings goal.')
    }
  }

  // Save a contribution to Supabase.
  const handleContributionSubmit = async (event, id) => {
    event.preventDefault()

    const amount = Number(contributionAmount)
    const goal = goals.find((item) => item.id === id)

    if (
      !goal ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setContributionError(
        'Enter a valid positive contribution amount.'
      )
      return
    }

    const remaining = goal.target - goal.saved

    if (amount > remaining) {
      setContributionError(
        `Your contribution cannot exceed ${formatCurrency(remaining)}.`
      )
      return
    }

    setContributing(true)
    setContributionError('')

    try {
      const updatedSaved = goal.saved + amount

      const { data, error } = await supabase
        .from('savings_goals')
        .update({
          saved_amount: updatedSaved,
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single()

      if (error) throw error

      setGoals((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                saved: Number(data.saved_amount),
              }
            : item
        )
      )

      setActiveGoalId(null)
      setContributionAmount('')
      setContributionError('')
    } catch (error) {
      setContributionError(
        error.message || 'Unable to save this contribution.'
      )
    } finally {
      setContributing(false)
    }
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
    (total, goal) => total + goal.target,
    0
  )

  const totalSaved = goals.reduce(
    (total, goal) => total + goal.saved,
    0
  )

  const totalRemaining = totalTarget - totalSaved

  const completedGoals = goals.filter(
    (goal) => goal.saved >= goal.target
  ).length

  const overallProgress = totalTarget > 0
    ? (totalSaved / totalTarget) * 100
    : 0

  return (
    <div className="savings-page redesigned-savings">

      {loading && (
        <p className="savings-loading">Loading your savings goals...</p>
      )}

      {pageError && (
        <p className="savings-form-error" role="alert">
          {pageError}
        </p>
      )}

      {!loading && !pageError && (
        <>
          {/* Introduction */}
          <section className="savings-intro">
            <div>
              <span className="section-kicker">
                YOUR FUTURE, YOUR GOALS
              </span>

              <h2>Big plans start with small steps.</h2>

              <p>
                Set a target, make contributions and watch your progress grow.
              </p>
            </div>

            <button
              type="button"
              className="savings-create-button"
              onClick={() => {
                setShowForm((previous) => !previous)
                setFormError('')
              }}
            >
              <span>{showForm ? '×' : '+'}</span>
              {showForm ? 'Close form' : 'Create a goal'}
            </button>
          </section>

          {/* Overall savings overview */}
          <section className="savings-hero">
            <div className="savings-hero-top">
              <span>TOTAL SAVINGS JOURNEY</span>
              <span>{overallProgress.toFixed(0)}% COMPLETE</span>
            </div>

            <div className="savings-hero-figures">
              <div>
                <p>YOU HAVE SAVED</p>
                <h2>{formatCurrency(totalSaved)}</h2>
              </div>

              <div className="savings-hero-target">
                <p>YOUR TOTAL TARGET</p>
                <strong>{formatCurrency(totalTarget)}</strong>
              </div>
            </div>

            <div className="savings-overall-track">
              <div
                className="savings-overall-fill"
                style={{
                  width: `${Math.min(overallProgress, 100)}%`,
                }}
              />
            </div>

            <div className="savings-hero-footer">
              <span>{goals.length} savings goals</span>
              <strong>
                {formatCurrency(totalRemaining)} left to achieve
              </strong>
            </div>
          </section>

          {/* Summary cards */}
          <section className="savings-summary-grid">
            <div className="savings-summary-card">
              <span className="savings-summary-icon">◉</span>
              <p>TOTAL SAVED</p>
              <strong>{formatCurrency(totalSaved)}</strong>
              <span>Across all your goals</span>
            </div>

            <div className="savings-summary-card">
              <span className="savings-summary-icon gold">◇</span>
              <p>REMAINING TARGET</p>
              <strong>{formatCurrency(totalRemaining)}</strong>
              <span>Still to be saved</span>
            </div>

            <div className="savings-summary-card">
              <span className="savings-summary-icon completed">✓</span>
              <p>GOALS ACHIEVED</p>
              <strong>{completedGoals} / {goals.length}</strong>
              <span>Completed milestones</span>
            </div>
          </section>

          {/* Create goal form */}
          {showForm && (
            <form
              className="savings-editor"
              onSubmit={handleSubmit}
            >
              <div className="savings-editor-heading">
                <div>
                  <span className="section-kicker">
                    START SOMETHING NEW
                  </span>
                  <h3>Create your savings goal</h3>
                </div>

                <button
                  type="button"
                  className="savings-close-button"
                  onClick={() => {
                    setShowForm(false)
                    setFormError('')
                  }}
                  aria-label="Close savings goal form"
                >
                  ×
                </button>
              </div>

              <div className="savings-editor-grid">
                <label>
                  Goal name
                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. New laptop"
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
              </div>

              {formError && (
                <p className="savings-form-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="savings-editor-actions">
                <button
                  type="button"
                  className="savings-cancel-button"
                  onClick={() => {
                    setShowForm(false)
                    setFormError('')
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="savings-save-button"
                  disabled={saving}
                >
                  {saving ? 'Creating...' : 'Create savings goal'}
                </button>
              </div>
            </form>
          )}

          {/* Individual goals */}
          <section className="savings-goals-section">
            <div className="savings-section-heading">
              <div>
                <span className="section-kicker">
                  YOUR MILESTONES
                </span>
                <h3>Savings goals</h3>
                <p>Every contribution brings you closer.</p>
              </div>

              <span className="savings-goal-count">
                {goals.length} goals
              </span>
            </div>

            {goals.length === 0 ? (
              <div className="savings-empty">
                <span>◇</span>
                <strong>Your next milestone starts here.</strong>
                <p>
                  Create your first savings goal and start tracking your progress.
                </p>
              </div>
            ) : (
              <div className="savings-goal-list">
                {goals.map((goal) => {
                  const percentage = goal.target > 0
                    ? (goal.saved / goal.target) * 100
                    : 0

                  const remaining = goal.target - goal.saved
                  const completed = remaining <= 0

                  return (
                    <article
                      className="savings-goal-card"
                      key={goal.id}
                    >
                      <div className="savings-goal-top">
                        <div>
                          <span className="savings-goal-label">
                            {completed
                              ? 'MILESTONE ACHIEVED'
                              : 'SAVINGS TARGET'}
                          </span>

                          <h4>{goal.title}</h4>
                        </div>

                        <div className="savings-goal-actions">
                          <span
                            className={`savings-goal-status ${
                              completed ? 'completed' : ''
                            }`}
                          >
                            {completed ? '✓ Completed' : 'In progress'}
                          </span>

                          <button
                            type="button"
                            className="savings-delete-button"
                            onClick={() =>
                              handleDeleteGoal(goal.id, goal.title)
                            }
                            aria-label={`Delete ${goal.title}`}
                            title="Delete savings goal"
                          >
                            <span aria-hidden="true">🗑</span>
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>

                      <div className="savings-goal-amounts">
                        <div>
                          <span>Saved so far</span>
                          <strong>{formatCurrency(goal.saved)}</strong>
                        </div>

                        <div>
                          <span>Target amount</span>
                          <strong>{formatCurrency(goal.target)}</strong>
                        </div>
                      </div>

                      <div className="savings-goal-track">
                        <div
                          className="savings-goal-fill"
                          style={{
                            width: `${Math.min(percentage, 100)}%`,
                          }}
                        />
                      </div>

                      <div className="savings-goal-progress">
                        <span>
                          {percentage.toFixed(0)}% completed
                          {goal.deadline
                            ? ` · Target: ${goal.deadline}`
                            : ''}
                        </span>

                        <strong>
                          {completed
                            ? 'Goal achieved!'
                            : `${formatCurrency(remaining)} to go`}
                        </strong>
                      </div>

                      {!completed && (
                        <div className="savings-contribution-area">
                          {activeGoalId === goal.id ? (
                            <form
                              className="savings-contribution-form"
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
                                <p
                                  className="savings-form-error"
                                  role="alert"
                                >
                                  {contributionError}
                                </p>
                              )}

                              <div className="savings-editor-actions">
                                <button
                                  type="button"
                                  className="savings-cancel-button"
                                  onClick={closeContributionForm}
                                  disabled={contributing}
                                >
                                  Cancel
                                </button>

                                <button
                                  type="submit"
                                  className="savings-save-button"
                                  disabled={contributing}
                                >
                                  {contributing
                                    ? 'Saving...'
                                    : 'Save contribution'}
                                </button>
                              </div>
                            </form>
                          ) : (
                            <button
                              type="button"
                              className="savings-contribute-button"
                              onClick={() =>
                                openContributionForm(goal.id)
                              }
                            >
                              <span>+</span> Add contribution
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default SavingsGoals
