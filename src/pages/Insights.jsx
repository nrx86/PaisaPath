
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
    const expensesList = transactions.filter(
      (item) => item.type === 'expense'
    )

    const income = transactions
      .filter((item) => item.type === 'income')
      .reduce((total, item) => total + item.amount, 0)

    const expenses = expensesList
      .reduce((total, item) => total + item.amount, 0)

    // Net savings excludes opening balance
    const savings = income - expenses

    const recordedBalance = openingBalance + savings

    const savingsRate = income > 0
      ? (savings / income) * 100
      : 0

    // Category-wise spending
    const categoryTotals = expensesList.reduce((totals, item) => {
      totals[item.category] =
        (totals[item.category] || 0) + item.amount

      return totals
    }, {})

    const categories = Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])

    const highestCategory = categories[0]

    const totalCategorySpending = expenses

    const highestCategoryShare = totalCategorySpending > 0 && highestCategory
      ? (highestCategory[1] / totalCategorySpending) * 100
      : 0

    // Monthly expense totals
    const monthlyTotals = expensesList.reduce((totals, item) => {
      const month = item.date.slice(0, 7)

      totals[month] = (totals[month] || 0) + item.amount

      return totals
    }, {})

    const months = Object.keys(monthlyTotals).sort()

    // Compare latest recorded month with previous recorded month
    const latestMonth = months.length >= 2
      ? months[months.length - 1]
      : null

    const previousMonth = months.length >= 2
      ? months[months.length - 2]
      : null

    const latestMonthSpending = latestMonth
      ? monthlyTotals[latestMonth]
      : null

    const previousMonthSpending = previousMonth
      ? monthlyTotals[previousMonth]
      : null

    const monthlyDifference = latestMonth
      ? latestMonthSpending - previousMonthSpending
      : null

    const monthlyChangePercentage =
      previousMonthSpending > 0
        ? (monthlyDifference / previousMonthSpending) * 100
        : null

    // Detect unusually large expenses using category median
const unusualTransactions = expensesList.filter((transaction) => {
  const categoryTransactions = expensesList
    .filter((item) => item.category === transaction.category)
    .map((item) => item.amount)
    .sort((a, b) => a - b)

  // Require at least 4 transactions in the category
  if (categoryTransactions.length < 4) {
    return false
  }

  const middle = Math.floor(categoryTransactions.length / 2)

  const median = categoryTransactions.length % 2 === 0
    ? (
        categoryTransactions[middle - 1] +
        categoryTransactions[middle]
      ) / 2
    : categoryTransactions[middle]

  return median > 0 && transaction.amount >= median * 2
})

    // Prepare actionable observations
    const insights = []

    if (highestCategory) {
      insights.push({
        title: 'Highest spending category',
        description: `${highestCategory[0]} accounts for ${highestCategoryShare.toFixed(1)}% of your recorded expenses.`,
      })
    }

    if (latestMonth && previousMonth) {
      const direction = monthlyDifference > 0
        ? 'increased'
        : monthlyDifference < 0
          ? 'decreased'
          : 'remained unchanged'

      insights.push({
        title: 'Month-on-month spending',
        description: monthlyDifference === 0
          ? `Spending remained unchanged at ₹${latestMonthSpending.toLocaleString('en-IN')} compared with the previous recorded month.`
          : `Spending ${direction} by ₹${Math.abs(monthlyDifference).toLocaleString('en-IN')} (${Math.abs(monthlyChangePercentage).toFixed(1)}%) compared with the previous recorded month.`,
      })
    } else {
      insights.push({
        title: 'Monthly comparison unavailable',
        description: 'Record expenses across at least two different months to unlock month-on-month comparisons.',
      })
    }

    if (unusualTransactions.length > 0) {
      insights.push({
        title: 'Unusually large transactions',
        description: `${unusualTransactions.length} transaction(s) are at least twice the median of all recorded expenses in their category. At least four transactions are required for assessment. Review flagged transactions to check whether they were expected.`,
      })
    } else {
      insights.push({
        title: 'No unusual transactions detected',
        description: 'No transactions currently meet the unusual-spending detection rule. Categories with fewer than four total transactions are not assessed.',
      })
    }

    if (savings < 0) {
      insights.push({
        title: 'Expenses exceed income',
        description: `Your recorded expenses exceed your recorded income by ₹${Math.abs(savings).toLocaleString('en-IN')}.`,
      })
    } else if (income > 0) {
      insights.push({
        title: 'Positive net savings',
        description: `You have retained ${savingsRate.toFixed(1)}% of your recorded income after expenses.`,
      })
    }

    return {
      income,
      expenses,
      savings,
      recordedBalance,
      savingsRate,
      categories,
      monthlyTotals,
      months,
      highestCategory,
      highestCategoryShare,
      latestMonth,
      previousMonth,
      latestMonthSpending,
      previousMonthSpending,
      monthlyDifference,
      monthlyChangePercentage,
      unusualTransactions,
      insights,
    }
  }, [transactions, openingBalance])

  const formatCurrency = (amount) =>
    `${amount < 0 ? '-' : ''}₹${Math.abs(amount).toLocaleString('en-IN')}`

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

      {/* Financial summary */}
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
          <strong>{analytics.savingsRate.toFixed(1)}%</strong>
        </div>
      </section>

      {/* Income versus expenses */}
      <section className="transactions-table-panel">
        <h3>Income vs expenses</h3>

        <div className="insight-chart">
          <Bar data={comparisonData} options={amountChartOptions} />
        </div>
      </section>

      {/* Existing charts */}
      <div className="insights-chart-grid">
        <section className="transactions-table-panel">
          <h3>Spending by category</h3>

          {analytics.categories.length === 0 ? (
            <p className="empty-transactions">
              No expense data available yet.
            </p>
          ) : (
            <div className="insight-chart doughnut-chart">
              <Doughnut data={categoryData} options={chartOptions} />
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

      {/* Month-on-month comparison */}
      <section className="transactions-table-panel">
        <h3>Month-on-month comparison</h3>

        {analytics.latestMonth ? (
          <div className="financial-insight-list">
            <div className="financial-insight">
              <span>Latest recorded month</span>
              <strong>{analytics.latestMonth}</strong>
            </div>

            <div className="financial-insight">
              <span>Latest month expenses</span>
              <strong>{formatCurrency(analytics.latestMonthSpending)}</strong>
            </div>

            <div className="financial-insight">
              <span>Previous recorded month</span>
              <strong>{analytics.previousMonth}</strong>
            </div>

            <div className="financial-insight">
              <span>Previous month expenses</span>
              <strong>{formatCurrency(analytics.previousMonthSpending)}</strong>
            </div>

            {analytics.monthlyDifference !== null && (
              <div className="financial-insight">
                <span>Spending change</span>
                <strong className={
                  analytics.monthlyDifference > 0
                    ? 'expense'
                    : 'income'
                }>
                  {analytics.monthlyDifference > 0 ? '+' : ''}
                  {formatCurrency(analytics.monthlyDifference)}
                  {analytics.monthlyChangePercentage !== null
                    ? ` (${analytics.monthlyChangePercentage.toFixed(1)}%)`
                    : ''}
                </strong>
              </div>
            )}
          </div>
        ) : (
          <p className="empty-transactions">
            Record expenses across at least two different months to compare spending.
          </p>
        )}
      </section>

      {/* Unusual spending */}
      <section className="transactions-table-panel">
        <h3>Unusual spending detection</h3>

        {analytics.unusualTransactions.length === 0 ? (
          <p className="empty-transactions">
            No unusual transactions detected with the current data.
          </p>
        ) : (
          <div className="financial-insight-list">
            {analytics.unusualTransactions.map((item) => (
              <div className="financial-insight" key={item.id}>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.category} · {item.date}</p>
                </div>

                <strong className="expense">
                  {formatCurrency(item.amount)}
                </strong>
              </div>
            ))}
          </div>
        )}

        <p className="empty-transactions">
  Detection compares each expense against the median of all recorded
  transactions in its category. At least four transactions are required.
  A flag is a prompt to review, not proof of an error.
        </p>
      </section>

      {/* Actionable observations */}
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
              {analytics.highestCategory
                ? `${analytics.highestCategory[0]} · ${formatCurrency(analytics.highestCategory[1])}`
                : 'No expense data'}
            </strong>
          </div>

          <div className="financial-insight">
            <span>Number of transactions</span>
            <strong>{transactions.length}</strong>
          </div>
        </div>

        <div className="financial-insight-list">
          {analytics.insights.map((insight, index) => (
            <div className="financial-insight" key={index}>
              <div>
                <strong>{insight.title}</strong>
                <p>{insight.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Insights
