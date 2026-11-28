
import { useEffect, useState } from 'react'
import { initialTransactions } from '../data/demoData'

function Transactions() {
  // Load previously saved transactions
  const [transactions, setTransactions] = useState(() => {
    try {
      const savedTransactions = localStorage.getItem('paisapath_transactions')
      return savedTransactions
        ? JSON.parse(savedTransactions)
        : initialTransactions
    } catch {
      return initialTransactions
    }
  })

  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('all')

  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: 'Food',
    type: 'expense',
    date: new Date().toISOString().slice(0, 10),
  })

  // Save transactions whenever the list changes
  useEffect(() => {
    localStorage.setItem(
      'paisapath_transactions',
      JSON.stringify(transactions)
    )
  }, [transactions])

  // Handle form input changes
  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Add a new transaction
  const handleSubmit = (event) => {
    event.preventDefault()

    const newTransaction = {
      ...formData,
      id: Date.now(),
      amount: Number(formData.amount),
    }

    setTransactions((previous) => [
      newTransaction,
      ...previous,
    ])

    setFormData({
      title: '',
      amount: '',
      category: 'Food',
      type: 'expense',
      date: new Date().toISOString().slice(0, 10),
    })

    setShowForm(false)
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
          className="add-transaction-button"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : '+ Add Transaction'}
        </button>
      </div>

      <div className="transaction-summary">
        <div className="transaction-stat">
          <span>Total income</span>
          <strong className="income">
            ₹{totalIncome.toLocaleString('en-IN')}
          </strong>
        </div>

        <div className="transaction-stat">
          <span>Total expenses</span>
          <strong className="expense">
            ₹{totalExpenses.toLocaleString('en-IN')}
          </strong>
        </div>

        <div className="transaction-stat">
          <span>Net balance</span>
          <strong>
            ₹{netBalance.toLocaleString('en-IN')}
          </strong>
        </div>
      </div>

      {showForm && (
        <form className="transaction-form" onSubmit={handleSubmit}>
          <h3>Add a transaction</h3>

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

          <button type="submit" className="add-transaction-button">
            Save Transaction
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

                <strong
                  className={
                    transaction.type === 'income' ? 'income' : 'expense'
                  }
                >
                  {transaction.type === 'income' ? '+' : '-'}₹
                  {transaction.amount.toLocaleString('en-IN')}
                </strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Transactions
