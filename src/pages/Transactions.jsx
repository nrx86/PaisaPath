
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

  // Handle form input changes
  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setFormError('')
  }

  // Open the form for a new transaction
  const handleAddClick = () => {
    setEditingId(null)
    setFormData(initialFormData())
    setFormError('')
    setShowForm((previous) => !previous)
  }

  // Open the form with existing transaction data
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

  // Save new or edited transaction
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

  // Cancel adding or editing
  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(initialFormData())
    setFormError('')
  }

  // Delete a transaction after confirmation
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

  // Filter transactions
  const filteredTransactions = transactions.filter((transaction) => {
    if (filter === 'all') return true
    return transaction.type === filter
  })

  // Calculate totals
  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((total, item) => total + item.amount, 0)

  const totalExpenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((total, item) => total + item.amount, 0)

  const netBalance = totalIncome - totalExpenses

  return (
    <div className="transactions-page">
      <div className="transactions-heading">
        <div>
          <h2>Manage your money</h2>
          <p>Keep track of every rupee you earn and spend.</p>
        </div>

        <button
          type="button"
          className="add-transaction-button"
          onClick={handleAddClick}
        >
          {showForm ? 'Cancel' : '+ Add Transaction'}
        </button>
      </div>

      <div className="transaction-summary">
        <div className="transaction-stat">
          <span>Total income</span>
          <strong className="income">
            {formatCurrency(totalIncome)}
          </strong>
        </div>

        <div className="transaction-stat">
          <span>Total expenses</span>
          <strong className="expense">
            {formatCurrency(totalExpenses)}
          </strong>
        </div>

        <div className="transaction-stat">
          <span>Net balance</span>
          <strong className={netBalance < 0 ? 'expense' : ''}>
            {netBalance < 0 ? '-' : ''}
            {formatCurrency(netBalance)}
          </strong>
        </div>
      </div>

      {showForm && (
        <form className="transaction-form" onSubmit={handleSubmit}>
          <h3>
            {editingId !== null ? 'Edit transaction' : 'Add a transaction'}
          </h3>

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
            Type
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

          {formError && (
            <p role="alert">{formError}</p>
          )}

          <button type="submit" className="add-transaction-button">
            {editingId !== null ? 'Update Transaction' : 'Save Transaction'}
          </button>

          <button
            type="button"
            className="cancel-contribution-button"
            onClick={handleCancel}
          >
            Cancel
          </button>
        </form>
      )}

      <section className="transactions-table-panel">
        <div className="transaction-list-heading">
          <h3>All transactions</h3>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All transactions</option>
            <option value="income">Income only</option>
            <option value="expense">Expenses only</option>
          </select>
        </div>

        {filteredTransactions.length === 0 ? (
          <p className="empty-transactions">
            No transactions found.
          </p>
        ) : (
          <div className="transaction-table">
            {filteredTransactions.map((transaction) => (
              <div
                className="transaction-table-row"
                key={transaction.id}
              >
                <div>
                  <strong>{transaction.title}</strong>
                  <span>
                    {transaction.category} · {transaction.date}
                  </span>
                </div>

                <div className="transaction-actions">
                  <strong
                    className={
                      transaction.type === 'income' ? 'income' : 'expense'
                    }
                  >
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </strong>

                  <button
                    type="button"
                    className="transaction-action-button"
                    onClick={() => handleEdit(transaction)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="transaction-action-button delete-action"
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
