
import { useMemo } from 'react'
import { useTransactions } from '../context/TransactionContext'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'

import { Bar, Doughnut, Line } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
)

function Insights() {
  const { transactions, openingBalance } = useTransactions()

  const analytics = useMemo(() => {
    const income = transactions
      .filter((item) => item.type === 'income')
      .reduce((total, item) => total + item.amount, 0)

    const expenses = transactions
      .filter((item) => item.type === 'expense')
      .reduce((total, item) => total + item.amount, 0)

    // Net savings excludes the opening balance
    const savings = income - expenses

    // Overall recorded balance includes the opening balance
    const recordedBalance = openingBalance + savings

    const savingsRate = income > 0
      ? (savings / income) * 100
      : 0

    const categoryTotals = transactions
      .filter((item) => item.type === 'expense')
      .reduce((totals, item) => {
        totals[item.category] =
          (totals[item.category] || 0) + item.amount

        return totals
      }, {})

    const categories = Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])

    const monthlyTotals = transactions.reduce((totals, item) => {
      if (item.type !== 'expense') return totals

      const month = item.date.slice(0, 7)

      totals[month] = (totals[month] || 0) + item.amount

      return totals
    }, {})

    const months = Object.keys(monthlyTotals).sort()

    return {
      income,
      expenses,
      savings,
      recordedBalance,
      savingsRate,
      categories,
      monthlyTotals,
      months,
    }
  }, [transactions, openingBalance])

  const formatCurrency = (amount) =>
    `${amount < 0 ? '-' : ''}₹${Math.abs(amount).toLocaleString('en-IN')}`

  const highestCategory = analytics.categories[0]

  const comparisonData = {
    labels: ['Income', 'Expenses', 'Net savings'],
    datasets: [
      {
        label: 'Amount (₹)',
        data: [
          analytics.income,
          analytics.expenses,
          analytics.savings,
        ],
        backgroundColor: ['#52796f', '#c58b72', '#8da99a'],
        borderRadius: 8,
      },
    ],
  }

  const categoryData = {
    labels: analytics.categories.map(([category]) => category),
    datasets: [
      {
        data: analytics.categories.map(([, amount]) => amount),
        backgroundColor: [
          '#52796f',
          '#8da99a',
          '#c58b72',
          '#d5b477',
          '#8a91a8',
          '#a6a6a6',
          '#b7a0ba',
        ],
        borderWidth: 0,
      },
    ],
  }

  const trendData = {
    labels: analytics.months.map((month) => {
      const [year, monthNumber] = month.split('-')

      return new Date(
        Number(year),
        Number(monthNumber) - 1
      ).toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })
    }),
    datasets: [
      {
        label: 'Monthly expenses',
        data: analytics.months.map(
          (month) => analytics.monthlyTotals[month]
        ),
        borderColor: '#52796f',
        backgroundColor: 'rgba(82, 121, 111, 0.12)',
        fill: true,
        tension: 0.35,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  }

  const amountChartOptions = {
    ...chartOptions,
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => `₹${value.toLocaleString('en-IN')}`,
        },
      },
    },
  }

  return (
    <div className="insights-page">
      <div className="transactions-heading">
        <div>
          <h2>Understand your spending.</h2>
          <p>Turn your transactions into useful financial insights.</p>
        </div>
      </div>

      <section className="transaction-summary">
        <div className="transaction-stat">
          <span>Recorded balance</span>
          <strong>{formatCurrency(analytics.recordedBalance)}</strong>
        </div>

        <div className="transaction-stat">
          <span>Total income</span>
          <strong className="income">
            {formatCurrency(analytics.income)}
          </strong>
        </div>

        <div className="transaction-stat">
          <span>Total expenses</span>
          <strong className="expense">
            {formatCurrency(analytics.expenses)}
          </strong>
        </div>

        <div className="transaction-stat">
          <span>Savings rate</span>
          <strong>
            {analytics.savingsRate.toFixed(1)}%
          </strong>
        </div>
      </section>

      <section className="transactions-table-panel">
        <h3>Income vs expenses</h3>

        <div className="insight-chart">
          <Bar data={comparisonData} options={amountChartOptions} />
        </div>
      </section>

      <div className="insights-chart-grid">
        <section className="transactions-table-panel">
          <h3>Spending by category</h3>

          {analytics.categories.length === 0 ? (
            <p className="empty-transactions">
              No expense data available yet.
            </p>
          ) : (
            <div className="insight-chart doughnut-chart">
              <Doughnut
                data={categoryData}
                options={chartOptions}
              />
            </div>
          )}
        </section>

        <section className="transactions-table-panel">
          <h3>Monthly spending trend</h3>

          {analytics.months.length === 0 ? (
            <p className="empty-transactions">
              No monthly spending data available yet.
            </p>
          ) : (
            <div className="insight-chart">
              <Line data={trendData} options={amountChartOptions} />
            </div>
          )}
        </section>
      </div>

      <section className="transactions-table-panel">
        <h3>Your financial insights</h3>

        <div className="financial-insight-list">
          <div className="financial-insight">
            <span>Opening balance</span>
            <strong>{formatCurrency(openingBalance)}</strong>
          </div>

          <div className="financial-insight">
            <span>Net savings from transactions</span>
            <strong className={analytics.savings >= 0 ? 'income' : 'expense'}>
              {formatCurrency(analytics.savings)}
            </strong>
          </div>

          <div className="financial-insight">
            <span>Highest spending category</span>
            <strong>
              {highestCategory
                ? `${highestCategory[0]} · ${formatCurrency(highestCategory[1])}`
                : 'No expense data'}
            </strong>
          </div>

          <div className="financial-insight">
            <span>Number of transactions</span>
            <strong>{transactions.length}</strong>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Insights
