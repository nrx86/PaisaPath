
import { useEffect, useState } from 'react'
import { useTransactions } from '../context/TransactionContext'

function Settings() {
  const { openingBalance, setOpeningBalance } = useTransactions()

  const [amount, setAmount] = useState(String(openingBalance))
  const [message, setMessage] = useState('')

  useEffect(() => {
    setAmount(String(openingBalance))
  }, [openingBalance])

  const handleSubmit = (event) => {
    event.preventDefault()

    const value = Number(amount)

    if (amount.trim() === '' || !Number.isFinite(value) || value < 0) {
      setMessage('Enter a valid non-negative amount.')
      return
    }

    setOpeningBalance(value)
    setMessage('Opening balance updated successfully.')
  }

  return (
    <div className="afford-page">
      <div className="transactions-heading">
        <div>
          <h2>Settings</h2>
          <p>Manage your PaisaPath financial preferences.</p>
        </div>
      </div>

      <section className="transactions-table-panel">
        <h3>Starting balance</h3>
        <p>
          Enter the money you already had when you started
          tracking your finances with PaisaPath.
        </p>

        <form className="transaction-form" onSubmit={handleSubmit}>
          <label>
            Opening balance (₹)
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value)
                setMessage('')
              }}
              placeholder="Enter opening balance"
              required
            />
          </label>

          <button
            type="submit"
            className="add-transaction-button"
          >
            Save opening balance
          </button>
        </form>

        {message && <p role="status">{message}</p>}
      </section>
    </div>
  )
}

export default Settings
