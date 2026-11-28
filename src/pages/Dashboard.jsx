
import { useTransactions } from '../context/TransactionContext'

function Dashboard() {
  const { transactions, openingBalance} = useTransactions()

  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((total, item) => total + item.amount, 0)

  const totalExpenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((total, item) => total + item.amount, 0)

  const balance = openingBalance + totalIncome - totalExpenses

  // Calculate spending by category
  const categoryTotals = transactions
    .filter((item) => item.type === 'expense')
    .reduce((totals, item) => {
      totals[item.category] = (totals[item.category] || 0) + item.amount
      return totals
    }, {})

  const categories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])

  const highestCategory = categories[0]

  // Get the five most recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  const formatCurrency = (amount) =>
    `₹${amount.toLocaleString('en-IN')}`

  return (
    <div className="dashboard-page">
      <section className="welcome-section">
        <div>
          <h2>Your money, your direction.</h2>
          <p>Here's an overview of your financial activity.</p>
        </div>
        <span className="date-label">November 2026</span>
      </section>

      <section className="transaction-summary">
        <div className="transaction-stat">
          <span>Total balance</span>
          <strong>{formatCurrency(balance)}</strong>
        </div>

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
      </section>

      <section className="transactions-table-panel">
        <h3>Spending by category</h3>

        {categories.length === 0 ? (
          <p>No expenses recorded yet.</p>
        ) : (
          <div className="category-list">
            {categories.map(([category, amount]) => (
              <div className="category-row" key={category}>
                <div className="category-info">
                  <strong>{category}</strong>
                  <span>{formatCurrency(amount)}</span>
                </div>

                <div className="category-track">
                  <div
                    className="category-fill"
                    style={{
                      width: `${(amount / totalExpenses) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {highestCategory && (
          <p className="category-insight">
            Your highest spending category is{' '}
            <strong>{highestCategory[0]}</strong>.
          </p>
        )}
      </section>

      <section className="transactions-table-panel">
        <h3>Recent transactions</h3>

        {recentTransactions.length === 0 ? (
          <p>No transactions recorded yet.</p>
        ) : (
          <div className="transaction-table">
            {recentTransactions.map((item) => (
              <div className="transaction-table-row" key={item.id}>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.category} · {item.date}</span>
                </div>

                <strong className={item.type === 'income' ? 'income' : 'expense'}>
                  {item.type === 'income' ? '+' : '-'}
                  {formatCurrency(item.amount)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Dashboard
