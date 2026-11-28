
import { useState } from 'react'
import { useTransactions } from '../context/TransactionContext'

const initialFormData = () => ({
  title: '',
  amount: '',
  category: 'Food',
  type: 'expense',
  date: new Date().toISOString().slice(0, 10),
})

function Transactions() {
  const {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useTransactions()

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [filter, setFilter] = useState('all')
  const [formError, setFormError] = useState('')
  const [formData, setFormData] = useState(initialFormData)

  const formatCurrency = (amount) =>
    `₹${Math.abs(amount).toLocaleString('en-IN')}`

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setFormError('')
  }

  const handleAddClick = () => {
    if (showForm && editingId === null) {
      handleCancel()
      return
    }

    setEditingId(null)
    setFormData(initialFormData())
    setFormError('')
    setShowForm(true)
  }

  const handleEdit = (transaction) => {
    setEditingId(transaction.id)

    setFormData({
      title: transaction.title,
      amount: String(transaction.amount),
      category: transaction.category,
      type: transaction.type,
      date: transaction.date,
    })

    setFormError('')
    setShowForm(true)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const title = formData.title.trim()
    const amount = Number(formData.amount)

    if (!title || !Number.isFinite(amount) || amount <= 0) {
      setFormError('Enter a valid description and positive amount.')
      return
    }

    const transactionData = {
      ...formData,
      title,
      amount,
    }

    if (editingId !== null) {
      updateTransaction(editingId, transactionData)
    } else {
      addTransaction(transactionData)
    }

    setFormData(initialFormData())
    setEditingId(null)
    setShowForm(false)
    setFormError('')
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(initialFormData())
    setFormError('')
  }

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this transaction?'
    )

    if (confirmed) {
      deleteTransaction(id)

      if (editingId === id) {
        handleCancel()
      }
    }
  }

  const filteredTransactions = transactions.filter((transaction) => {
    if (filter === 'all') return true
    return transaction.type === filter
  })

  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((total, item) => total + item.amount, 0)

  const totalExpenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((total, item) => total + item.amount, 0)

  const netBalance = totalIncome - totalExpenses

  return (
    <div className="transactions-page redesigned-transactions">

      {/* Page introduction */}
      <section className="transactions-intro">
        <div>
          <span className="section-kicker">YOUR MONEY MOVEMENT</span>
          <h2>Every rupee has a story.</h2>
          <p>
            Track what comes in, what goes out, and where it goes.
          </p>
        </div>

        <button
          type="button"
          className="ledger-add-button"
          onClick={handleAddClick}
        >
          <span>+</span>
          {showForm && editingId === null ? 'Close form' : 'Add transaction'}
        </button>
      </section>

      {/* Financial summary */}
      <section className="ledger-summary">

        <div className="ledger-stat">
          <span className="ledger-stat-label">TOTAL INCOME</span>
          <strong className="income">{formatCurrency(totalIncome)}</strong>
          <span className="ledger-stat-caption">Money received</span>
        </div>

        <div className="ledger-stat">
          <span className="ledger-stat-label">TOTAL EXPENSES</span>
          <strong className="expense">{formatCurrency(totalExpenses)}</strong>
          <span className="ledger-stat-caption">Money spent</span>
        </div>

        <div className="ledger-stat">
          <span className="ledger-stat-label">NET BALANCE</span>
          <strong className={netBalance < 0 ? 'expense' : 'income'}>
            {netBalance < 0 ? '-' : ''}
            {formatCurrency(netBalance)}
          </strong>
          <span className="ledger-stat-caption">Income minus expenses</span>
        </div>

      </section>

      {/* Add / edit transaction form */}
      {showForm && (
        <form className="ledger-form" onSubmit={handleSubmit}>

          <div className="ledger-form-heading">
            <div>
              <span className="section-kicker">
                {editingId !== null ? 'UPDATE ENTRY' : 'NEW ENTRY'}
              </span>
              <h3>
                {editingId !== null
                  ? 'Edit transaction'
                  : 'Add a transaction'}
              </h3>
            </div>

            <button
              type="button"
              className="ledger-close-button"
              onClick={handleCancel}
              aria-label="Close transaction form"
            >
              ×
            </button>
          </div>

          <div className="ledger-form-grid">

            <label>
              Description
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Lunch at college"
                required
              />
            </label>

            <label>
              Amount (₹)
              <input
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                placeholder="Enter amount"
                required
              />
            </label>

            <label>
              Transaction type
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>

            <label>
              Category
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option>Food</option>
                <option>Travel</option>
                <option>Shopping</option>
                <option>Education</option>
                <option>Entertainment</option>
                <option>Health</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              Date
              <input
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </label>

          </div>

          {formError && (
            <p className="ledger-form-error" role="alert">
              {formError}
            </p>
          )}

          <div className="ledger-form-actions">
            <button
              type="button"
              className="ledger-cancel-button"
              onClick={handleCancel}
            >
              Cancel
            </button>

            <button type="submit" className="ledger-save-button">
              {editingId !== null ? 'Update transaction' : 'Save transaction'}
            </button>
          </div>

        </form>
      )}

      {/* Transaction ledger */}
      <section className="ledger-table-card">

        <div className="ledger-table-heading">
          <div>
            <span className="section-kicker">YOUR RECORDS</span>
            <h3>Transaction history</h3>
            <p>
              {filteredTransactions.length} transaction
              {filteredTransactions.length !== 1 ? 's' : ''} found
            </p>
          </div>

          <select
            className="ledger-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter transactions"
          >
            <option value="all">All transactions</option>
            <option value="income">Income only</option>
            <option value="expense">Expenses only</option>
          </select>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="ledger-empty">
            <span>₹</span>
            <strong>No transactions found</strong>
            <p>Try another filter or add a new transaction.</p>
          </div>
        ) : (
          <div className="ledger-entries">

            {filteredTransactions.map((transaction) => (
              <div className="ledger-entry" key={transaction.id}>

                <div className={`ledger-entry-icon ${transaction.type}`}>
                  {transaction.type === 'income' ? '↗' : '↘'}
                </div>

                <div className="ledger-entry-details">
                  <strong>{transaction.title}</strong>
                  <span>
                    {transaction.category} · {transaction.date}
                  </span>
                </div>

                <strong className={`ledger-entry-amount ${transaction.type}`}>
                  {transaction.type === 'income' ? '+' : '-'}
                  {formatCurrency(transaction.amount)}
                </strong>

                <div className="ledger-entry-actions">
                  <button
                    type="button"
                    onClick={() => handleEdit(transaction)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="ledger-delete-button"
                    onClick={() => handleDelete(transaction.id)}
                  >
                    Delete
                  </button>
                </div>

              </div>
            ))}

          </div>
        )}

      </section>
    </div>
  )
}

export default Transactions
