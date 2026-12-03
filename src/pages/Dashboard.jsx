
import { useTransactions } from '../context/TransactionContext'

function Dashboard({ onOpenDetails }) {
  const { transactions, openingBalance } = useTransactions()

  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((total, item) => total + Number(item.amount || 0), 0)

  const totalExpenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((total, item) => total + Number(item.amount || 0), 0)

  const balance = openingBalance + totalIncome - totalExpenses
  const savings = totalIncome - totalExpenses

  const categoryTotals = transactions
    .filter((item) => item.type === 'expense')
    .reduce((totals, item) => {
      totals[item.category] =
        (totals[item.category] || 0) + Number(item.amount || 0)
      return totals
    }, {})

  const categories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])

  const highestCategory = categories[0]

  const recentTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  const formatCurrency = (amount) =>
    `₹${amount.toLocaleString('en-IN')}`

  const currentMonth = new Date().toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })

  const categoryColors = [
    '#4F806B',
    '#D6B875',
    '#C87563',
  ]

  return (
    <div className="dashboard-page">

      {/* Dashboard introduction */}
      <section className="dashboard-intro">
        <div>
          <span className="section-kicker">YOUR FINANCIAL OVERVIEW</span>
          <h2>Your money, your direction.</h2>
          <p>A little clarity goes a long way. Here's where you stand.</p>
        </div>

        <span className="dashboard-period">{currentMonth}</span>
      </section>

      {/* Main balance section */}
      <section className="balance-hero">
        <div className="balance-hero-top">
          <span>YOUR TOTAL BALANCE</span>
          <span className="balance-live-label">
            <span className="balance-live-dot" />
            CURRENT POSITION
          </span>
        </div>

        <h2>{formatCurrency(balance)}</h2>

        <div className="balance-hero-bottom">
          <p>
            {savings >= 0
              ? `You've retained ${formatCurrency(savings)} from your recorded income.`
              : `Your recorded expenses exceed your income by ${formatCurrency(Math.abs(savings))}.`}
          </p>
          <span className="balance-mark">₹</span>
        </div>
      </section>

      {/* Financial summary */}
      <section className="dashboard-stat-grid">

        {/* Clickable Income Card */}
        <button
          type="button"
          className="dashboard-stat income-stat clickable-stat"
          onClick={() => onOpenDetails({ type: 'income' })}
        >
          <div className="dashboard-stat-top">
            <span className="stat-indicator">INCOME</span>
            <span className="stat-symbol">↗</span>
          </div>

          <strong>{formatCurrency(totalIncome)}</strong>
          <p>Total recorded income · View details →</p>
        </button>

        {/* Clickable Expenses Card */}
        <button
          type="button"
          className="dashboard-stat expense-stat clickable-stat"
          onClick={() => onOpenDetails({ type: 'expense' })}
        >
          <div className="dashboard-stat-top">
            <span className="stat-indicator">EXPENSES</span>
            <span className="stat-symbol">↘</span>
          </div>

          <strong>{formatCurrency(totalExpenses)}</strong>
          <p>Total recorded expenses · View details →</p>
        </button>

        {/* Net Savings Card */}
        <div className="dashboard-stat savings-stat">
          <div className="dashboard-stat-top">
            <span className="stat-indicator">NET SAVINGS</span>
            <span className="stat-symbol">◎</span>
          </div>

          <strong>{formatCurrency(savings)}</strong>
          <p>Income minus expenses</p>
        </div>

      </section>

      {/* Analysis and transactions */}
      <section className="dashboard-content-grid">

        {/* Spending Breakdown */}
        <div className="dashboard-section-card spending-card">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-kicker">WHERE IT GOES</span>
              <h3>Spending breakdown</h3>
            </div>

            <span className="section-count">
              {categories.length} categories
            </span>
          </div>

          {categories.length === 0 ? (
            <p className="dashboard-empty">
              No expenses recorded yet.
            </p>
          ) : (
            <div className="dashboard-category-list">
              {categories.map(([category, amount], index) => {
                const percentage = totalExpenses > 0
                  ? (amount / totalExpenses) * 100
                  : 0

                return (
                  <button
                    type="button"
                    className="dashboard-category clickable-category"
                    key={category}
                    onClick={() =>
                      onOpenDetails({
                        type: 'expense',
                        category,
                      })
                    }
                  >
                    <div className="dashboard-category-heading">
                      <div className="dashboard-category-name">
                        <span
                          className="dashboard-category-dot"
                          style={{
                            backgroundColor:
                              categoryColors[index % categoryColors.length],
                          }}
                        />

                        <strong>{category}</strong>
                      </div>

                      <div className="dashboard-category-value">
                        <strong>{formatCurrency(amount)}</strong>
                        <span>{percentage.toFixed(1)}%</span>
                      </div>
                    </div>

                    <div className="dashboard-category-track">
                      <div
                        className="dashboard-category-fill"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor:
                            categoryColors[index % categoryColors.length],
                        }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {highestCategory && (
            <div className="dashboard-highlight">
              <span className="highlight-symbol">↗</span>

              <p>
                Your highest spending category is{' '}
                <strong>{highestCategory[0]}</strong>, at{' '}
                <strong>{formatCurrency(highestCategory[1])}</strong>.
              </p>
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="dashboard-section-card recent-card">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-kicker">MONEY MOVEMENT</span>
              <h3>Recent activity</h3>
            </div>

            <span className="section-count">
              Latest 5
            </span>
          </div>

          {recentTransactions.length === 0 ? (
            <p className="dashboard-empty">
              No transactions recorded yet.
            </p>
          ) : (
            <div className="dashboard-recent-list">
              {recentTransactions.map((item) => (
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
        </div>

      </section>

      {/* Spending insight */}
      <section className="dashboard-bottom-note">
        <span className="bottom-note-symbol">✳</span>

        <div>
          <strong>Stay aware. Spend intentionally.</strong>
          <p>
            PaisaPath helps you understand your money habits,
            one transaction at a time.
          </p>
        </div>
      </section>

    </div>
  )
}

export default Dashboard
