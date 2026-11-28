
import { useMemo, useState } from 'react'
import { useTransactions } from '../context/TransactionContext'

function evaluatePurchase({
  balance,
  essentialExpenses,
  savingsCommitments,
  purchasePrice,
}) {
  const values = [
    balance,
    essentialExpenses,
    savingsCommitments,
    purchasePrice,
  ]

  if (
    values.some((value) => value === '' || value === null || value === undefined)
  ) {
    return {
      status: 'NEED_MORE_INFO',
      message: 'Complete all financial fields to evaluate this purchase.',
    }
  }

  if (
    values.some((value) => !Number.isFinite(Number(value)) || Number(value) < 0)
  ) {
    return {
      status: 'NEED_MORE_INFO',
      message: 'Please enter valid non-negative amounts.',
    }
  }

  const balanceAmount = Number(balance)
  const essentials = Number(essentialExpenses)
  const commitments = Number(savingsCommitments)
  const price = Number(purchasePrice)

  const discretionaryAmount =
    balanceAmount - essentials - commitments

  const remainingAfterPurchase =
    discretionaryAmount - price

  if (discretionaryAmount < 0) {
    return {
      status: 'NOT_RECOMMENDED',
      discretionaryAmount,
      remainingAfterPurchase,
      message: 'Your essential expenses and savings commitments already exceed your recorded balance.',
    }
  }

  if (price > balanceAmount) {
    return {
      status: 'NOT_RECOMMENDED',
      discretionaryAmount,
      remainingAfterPurchase,
      message: 'The purchase price exceeds your recorded balance.',
    }
  }

  if (price > discretionaryAmount) {
    return {
      status: 'WAIT',
      discretionaryAmount,
      remainingAfterPurchase,
      message: 'This purchase would use money reserved for essential expenses or savings commitments.',
    }
  }

  return {
    status: 'AFFORDABLE',
    discretionaryAmount,
    remainingAfterPurchase,
    message: 'This purchase fits within your available discretionary amount.',
  }
}

function CanIAfford() {
  const { transactions, openingBalance } = useTransactions()

  const recordedBalance = useMemo(() => {
    return transactions.reduce((balance, item) => {
      return balance + (
        item.type === 'income' ? item.amount : -item.amount
      )
    }, openingBalance)
  }, [transactions, openingBalance])

  const [formData, setFormData] = useState({
    product: '',
    price: '',
    essentialExpenses: '',
    savingsCommitments: '',
  })

  const [result, setResult] = useState(null)

  const formatCurrency = (amount) =>
    `₹${Math.abs(amount).toLocaleString('en-IN')}`

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setResult(null)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const evaluation = evaluatePurchase({
      balance: recordedBalance,
      essentialExpenses: formData.essentialExpenses,
      savingsCommitments: formData.savingsCommitments,
      purchasePrice: formData.price,
    })

    setResult(evaluation)
  }

  return (
    <div className="afford-page">
      <div className="transactions-heading">
        <div>
          <h2>Think before you spend.</h2>
          <p>Understand how a purchase fits into your finances.</p>
        </div>
      </div>

      <section className="transaction-summary">
        <div className="transaction-stat">
  <span>Net balance from all logged transactions</span>
  <strong>
    {recordedBalance < 0 ? '-' : ''}
    {formatCurrency(recordedBalance)}
  </strong>
  <small>
    Calculated from recorded income and expenses. This may differ
    from your actual bank balance.
  </small>
</div>
      </section>

      <section className="transactions-table-panel">
        <h3>Evaluate a purchase</h3>

        <form className="transaction-form" onSubmit={handleSubmit}>
          <label>
            What do you want to buy?
            <input
              name="product"
              value={formData.product}
              onChange={handleChange}
              placeholder="e.g. Wireless headphones"
              required
            />
          </label>

          <label>
            Purchase price (₹)
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={formData.price}
              onChange={handleChange}
              placeholder="Enter price"
              required
            />
          </label>

          <label>
            Upcoming essential expenses (₹)
            <input
              name="essentialExpenses"
              type="number"
              min="0"
              step="0.01"
              value={formData.essentialExpenses}
              onChange={handleChange}
              placeholder="Enter amount"
              required
            />
          </label>

          <label>
            Savings commitments (₹)
            <input
              name="savingsCommitments"
              type="number"
              min="0"
              step="0.01"
              value={formData.savingsCommitments}
              onChange={handleChange}
              placeholder="Enter amount"
              required
            />
          </label>

          <button
            type="submit"
            className="add-transaction-button"
          >
            Check affordability
          </button>
        </form>
      </section>

      {result && (
        <section className="transactions-table-panel">
          <h3>Purchase evaluation</h3>

          <strong>{result.status.replaceAll('_', ' ')}</strong>

          <p>{result.message}</p>

          {result.discretionaryAmount !== undefined && (
            <>
              <p>
                Available discretionary amount:{' '}
                {formatCurrency(result.discretionaryAmount)}
              </p>

              <p>
                Remaining after purchase:{' '}
                {result.remainingAfterPurchase < 0 ? '-' : ''}
                {formatCurrency(result.remainingAfterPurchase)}
              </p>
            </>
          )}
        </section>
      )}
    </div>
  )
}

export default CanIAfford
