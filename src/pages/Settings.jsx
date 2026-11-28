
import { useEffect, useState } from 'react'
import { useTransactions } from '../context/TransactionContext'

function Settings() {
  const { openingBalance, setOpeningBalance } = useTransactions()

  const [amount, setAmount] = useState(String(openingBalance))
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')

  useEffect(() => {
    setAmount(String(openingBalance))
  }, [openingBalance])

  const formatCurrency = (value) =>
    `₹${Number(value).toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    })}`

  const handleSubmit = (event) => {
    event.preventDefault()

    const value = Number(amount)

    if (
      amount.trim() === '' ||
      !Number.isFinite(value) ||
      value < 0
    ) {
      setMessage('Enter a valid non-negative amount.')
      setMessageType('error')
      return
    }

    setOpeningBalance(value)
    setMessage('Opening balance updated successfully.')
    setMessageType('success')
  }

  return (
    <div className="settings-page redesigned-settings">

      {/* Introduction */}
      <section className="settings-intro">
        <div>
          <span className="section-kicker">YOUR FINANCIAL FOUNDATION</span>
          <h2>Start with what you have.</h2>
          <p>
            Set the balance you had before beginning your PaisaPath journey.
          </p>
        </div>
      </section>

      {/* Opening balance overview */}
      <section className="settings-balance-hero">
        <div className="settings-balance-label">
          <span>YOUR STARTING POINT</span>
          <span>01 / FINANCIAL BASELINE</span>
        </div>

        <div className="settings-balance-content">
          <div>
            <p>CURRENT OPENING BALANCE</p>
            <h2>{formatCurrency(openingBalance)}</h2>
          </div>

          <span className="settings-balance-symbol">₹</span>
        </div>

        <p className="settings-balance-description">
          This amount forms the starting point for your recorded financial
          balance. Your subsequent income and expenses are added to it.
        </p>
      </section>

      {/* Balance editor */}
      <section className="settings-editor">

        <div className="settings-editor-heading">
          <div>
            <span className="section-kicker">BALANCE MANAGEMENT</span>
            <h3>Update your starting balance</h3>
            <p>
              Enter the money you already had when you started tracking
              your finances.
            </p>
          </div>
        </div>

        <form className="settings-balance-form" onSubmit={handleSubmit}>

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
                setMessageType('')
              }}
              placeholder="Enter opening balance"
              required
            />
          </label>

          <div className="settings-form-footer">
            <span>Enter a non-negative amount.</span>

            <button type="submit" className="settings-save-button">
              Save changes <span>→</span>
            </button>
          </div>

          {message && (
            <p
              className={`settings-feedback ${messageType}`}
              role={messageType === 'error' ? 'alert' : 'status'}
            >
              {message}
            </p>
          )}

        </form>
      </section>

      {/* Information */}
      <section className="settings-information">
        <span>i</span>
        <div>
          <strong>How your opening balance works</strong>
          <p>
            PaisaPath calculates your recorded balance using your opening
            balance, logged income and logged expenses. Updating this value
            changes the starting point of that calculation; it does not
            create a transaction.
          </p>
        </div>
      </section>

    </div>
  )
}

export default Settings
