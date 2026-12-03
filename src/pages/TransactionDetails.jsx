import { useTransactions } from '../context/TransactionContext'

function TransactionDetails({ type, category, onBack }) {
  const { transactions } = useTransactions()

  const filteredTransactions = transactions
    .filter((item) => {
      if (item.type !== type) return false
      if (category && item.category !== category) return false
      return true
    })
    .sort((a, b) => b.date.localeCompare(a.date))

  const totalAmount = filteredTransactions.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  )

  const formatCurrency = (amount) =>
    `₹${amount.toLocaleString('en-IN')}`

  const pageTitle = category
    ? `${category} Details`
    : type === 'income'
      ? 'Income Details'
      : 'Expense Details'

  return (
    <div className="transaction-details-page">
      <button
        type="button"
        className="details-back-button"
        onClick={onBack}
      >
        ← Back to Dashboard
      </button>

      <section className="details-intro">
        <span className="section-kicker">FINANCIAL BREAKDOWN</span>
        <h2>{pageTitle}</h2>
        <p>
          Review your {category || type} transactions
          and understand where your money is going.
        </p>
      </section>

      <section className="details-summary">
        <div>
          <span>TOTAL AMOUNT</span>
          <strong>{formatCurrency(totalAmount)}</strong>
        </div>
        <div>
          <span>TRANSACTIONS</span>
          <strong>{filteredTransactions.length}</strong>
        </div>
      </section>

      <section className="details-transactions">
        <div className="dashboard-section-heading">
          <div>
            <span className="section-kicker">TRANSACTION HISTORY</span>
            <h3>All transactions</h3>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <p className="dashboard-empty">
            No transactions found for this section.
          </p>
        ) : (
          <div className="dashboard-recent-list">
            {filteredTransactions.map((item) => (
              <div className="dashboard-recent-item" key={item.id}>
                <div className={`recent-type-icon ${item.type}`}>
                  {item.type === 'income' ? '↗' : '↘'}
                </div>
                <div className="recent-item-details">
                  <strong>{item.title}</strong>
                  <span>{item.category} · {item.date}</span>
                </div>
                <strong className={`recent-amount ${item.type}`}>
                  {item.type === 'income' ? '+' : '-'}
                  {formatCurrency(Number(item.amount || 0))}
                </strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default TransactionDetails