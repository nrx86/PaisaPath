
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

    const expenses = expensesList.reduce(
      (total, item) => total + item.amount,
      0
    )

    const savings = income - expenses
    const recordedBalance = openingBalance + savings

    const savingsRate = income > 0
      ? (savings / income) * 100
      : 0

    const categoryTotals = expensesList.reduce((totals, item) => {
      totals[item.category] =
        (totals[item.category] || 0) + item.amount
      return totals
    }, {})

    const categories = Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])

    const highestCategory = categories[0]
    const totalCategorySpending = expenses

    const highestCategoryShare =
      totalCategorySpending > 0 && highestCategory
        ? (highestCategory[1] / totalCategorySpending) * 100
        : 0

    const monthlyTotals = expensesList.reduce((totals, item) => {
      const month = item.date.slice(0, 7)
      totals[month] = (totals[month] || 0) + item.amount
      return totals
    }, {})

    const months = Object.keys(monthlyTotals).sort()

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

    const unusualTransactions = expensesList.filter((transaction) => {
      const categoryTransactions = expensesList
        .filter((item) => item.category === transaction.category)
        .map((item) => item.amount)
        .sort((a, b) => a - b)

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

  const formatMonth = (month) => {
    if (!month) return '—'

    const [year, monthNumber] = month.split('-')

    return new Date(
      Number(year),
      Number(monthNumber) - 1
    ).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    })
  }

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
        backgroundColor: [
          '#4F806B',
          '#C87563',
          '#D6B875',
        ],
        borderRadius: 7,
        maxBarThickness: 65,
      },
    ],
  }

  const categoryData = {
    labels: analytics.categories.map(([category]) => category),
    datasets: [
      {
        data: analytics.categories.map(([, amount]) => amount),
        backgroundColor: [
          '#4F806B',
          '#D6B875',
          '#C87563',
          '#252D29',
          '#A7B9AE',
          '#E2D2A8',
          '#D9A092',
        ],
        borderWidth: 0,
        hoverOffset: 7,
      },
    ],
  }

  const trendData = {
    labels: analytics.months.map(formatMonth),
    datasets: [
      {
        label: 'Monthly expenses',
        data: analytics.months.map(
          (month) => analytics.monthlyTotals[month]
        ),
        borderColor: '#4F806B',
        backgroundColor: 'rgba(79, 128, 107, 0.13)',
        pointBackgroundColor: '#D6B875',
        pointBorderColor: '#4F806B',
        pointRadius: 4,
        pointHoverRadius: 6,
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
        labels: {
          color: '#252D29',
          usePointStyle: true,
          padding: 18,
          font: {
            family: 'Inter',
            size: 11,
          },
        },
      },
      tooltip: {
        backgroundColor: '#252D29',
        titleColor: '#FFFFFF',
        bodyColor: '#FFFFFF',
        padding: 12,
        cornerRadius: 8,
      },
    },
  }

  const amountChartOptions = {
    ...chartOptions,
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#252D29',
          font: {
            family: 'Inter',
            size: 11,
          },
        },
        border: {
          display: false,
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(37, 45, 41, 0.08)',
        },
        ticks: {
          color: '#252D29',
          callback: (value) => `₹${value.toLocaleString('en-IN')}`,
          font: {
            family: 'Inter',
            size: 10,
          },
        },
        border: {
          display: false,
        },
      },
    },
  }

  const savingsRateLabel = analytics.savingsRate < 0
    ? 'Negative savings rate'
    : 'Income retained after expenses'

  return (
    <div className="insights-page redesigned-insights">

      {/* Introduction */}
      <section className="insights-intro">
        <div>
          <span className="section-kicker">YOUR FINANCIAL INTELLIGENCE</span>
          <h2>See the story behind your spending.</h2>
          <p>
            Turn everyday transactions into a clearer picture of your money.
          </p>
        </div>
      </section>

      {/* Financial overview */}
      <section className="insights-overview-hero">
        <div className="insights-overview-top">
          <span>RECORDED FINANCIAL POSITION</span>
          <span>LIVE FROM YOUR TRANSACTIONS</span>
        </div>

        <div className="insights-overview-main">
          <div>
            <p>RECORDED BALANCE</p>
            <h2>{formatCurrency(analytics.recordedBalance)}</h2>
          </div>

          <div className="insights-savings-rate">
            <span>SAVINGS RATE</span>
            <strong>{analytics.savingsRate.toFixed(1)}%</strong>
            <small>{savingsRateLabel}</small>
          </div>
        </div>

        <div className="insights-overview-footer">
          <span>Income minus expenses, plus opening balance</span>
          <span>{transactions.length} recorded transactions</span>
        </div>
      </section>

      {/* Summary cards */}
      <section className="insights-summary-grid">
        <div className="insights-summary-card">
          <span className="insights-summary-label">TOTAL INCOME</span>
          <strong className="income">
            {formatCurrency(analytics.income)}
          </strong>
          <span>Money received</span>
        </div>

        <div className="insights-summary-card">
          <span className="insights-summary-label">TOTAL EXPENSES</span>
          <strong className="expense">
            {formatCurrency(analytics.expenses)}
          </strong>
          <span>Money spent</span>
        </div>

        <div className="insights-summary-card">
          <span className="insights-summary-label">NET SAVINGS</span>
          <strong className={analytics.savings >= 0 ? 'income' : 'expense'}>
            {formatCurrency(analytics.savings)}
          </strong>
          <span>Income minus expenses</span>
        </div>
      </section>

      {/* Income and expenses chart */}
      <section className="insights-panel insights-primary-chart">
        <div className="insights-panel-heading">
          <div>
            <span className="section-kicker">THE BIG PICTURE</span>
            <h3>Income vs expenses</h3>
            <p>Compare your recorded income, expenses and net savings.</p>
          </div>
        </div>

        <div className="insights-chart-large">
          <Bar data={comparisonData} options={amountChartOptions} />
        </div>
      </section>

      {/* Category and trend charts */}
      <div className="insights-analysis-grid">

        <section className="insights-panel">
          <div className="insights-panel-heading">
            <div>
              <span className="section-kicker">WHERE IT GOES</span>
              <h3>Spending by category</h3>
              <p>How your recorded expenses are distributed.</p>
            </div>
          </div>

          {analytics.categories.length === 0 ? (
            <div className="insights-empty">
              No expense data available yet.
            </div>
          ) : (
            <>
              <div className="insights-doughnut-chart">
                <Doughnut
                  data={categoryData}
                  options={{
                    ...chartOptions,
                    cutout: '68%',
                  }}
                />
              </div>

              <div className="insights-category-list">
                {analytics.categories.map(([category, amount], index) => (
                  <div className="insights-category-row" key={category}>
                    <span className={`insights-category-dot dot-${index % 7}`} />
                    <span>{category}</span>
                    <strong>{formatCurrency(amount)}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="insights-panel">
          <div className="insights-panel-heading">
            <div>
              <span className="section-kicker">OVER TIME</span>
              <h3>Monthly spending trend</h3>
              <p>Track how your expenses change across recorded months.</p>
            </div>
          </div>

          {analytics.months.length === 0 ? (
            <div className="insights-empty">
              No monthly spending data available yet.
            </div>
          ) : (
            <div className="insights-chart-medium">
              <Line data={trendData} options={amountChartOptions} />
            </div>
          )}
        </section>

      </div>

      {/* Month-on-month comparison */}
      <section className="insights-panel">
        <div className="insights-panel-heading">
          <div>
            <span className="section-kicker">MONTHLY REVIEW</span>
            <h3>Month-on-month comparison</h3>
            <p>Latest recorded month compared with the previous recorded month.</p>
          </div>
        </div>

        {analytics.latestMonth ? (
          <div className="insights-comparison-grid">
            <div className="insights-comparison-item">
              <span>LATEST RECORDED MONTH</span>
              <strong>{formatMonth(analytics.latestMonth)}</strong>
              <p>{formatCurrency(analytics.latestMonthSpending)}</p>
            </div>

            <div className="insights-comparison-item">
              <span>PREVIOUS RECORDED MONTH</span>
              <strong>{formatMonth(analytics.previousMonth)}</strong>
              <p>{formatCurrency(analytics.previousMonthSpending)}</p>
            </div>

            <div className="insights-comparison-item comparison-change">
              <span>SPENDING CHANGE</span>
              {analytics.monthlyDifference !== null ? (
                <>
                  <strong className={
                    analytics.monthlyDifference > 0
                      ? 'expense'
                      : 'income'
                  }>
                    {analytics.monthlyDifference > 0 ? '+' : ''}
                    {formatCurrency(analytics.monthlyDifference)}
                  </strong>
                  <p>
                    {analytics.monthlyChangePercentage !== null
                      ? `${analytics.monthlyChangePercentage > 0 ? '+' : ''}${analytics.monthlyChangePercentage.toFixed(1)}%`
                      : 'Percentage unavailable'}
                  </p>
                </>
              ) : (
                <strong>—</strong>
              )}
            </div>
          </div>
        ) : (
          <div className="insights-empty">
            Record expenses across at least two different months to compare spending.
          </div>
        )}
      </section>

      {/* Unusual spending */}
      <section className="insights-panel">
        <div className="insights-panel-heading">
          <div>
            <span className="section-kicker">SPENDING WATCH</span>
            <h3>Unusual spending detection</h3>
            <p>Transactions that stand out against their category history.</p>
          </div>

          <span className="insights-count-pill">
            {analytics.unusualTransactions.length} flagged
          </span>
        </div>

        {analytics.unusualTransactions.length === 0 ? (
          <div className="insights-empty">
            No unusual transactions detected with the current data.
          </div>
        ) : (
          <div className="insights-flagged-list">
            {analytics.unusualTransactions.map((item) => (
              <div className="insights-flagged-row" key={item.id}>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.category} · {item.date}</span>
                </div>

                <strong className="expense">
                  {formatCurrency(item.amount)}
                </strong>
              </div>
            ))}
          </div>
        )}

        <div className="insights-method-note">
          Detection compares each expense against the median of recorded
          transactions in its category. At least four transactions are
          required. A flag is a prompt to review, not proof of an error.
        </div>
      </section>

      {/* Financial intelligence */}
      <section className="insights-panel">
        <div className="insights-panel-heading">
          <div>
            <span className="section-kicker">WHAT THE NUMBERS SAY</span>
            <h3>Your financial insights</h3>
            <p>Useful observations based on your recorded activity.</p>
          </div>
        </div>

        <div className="insights-facts-grid">
          <div className="insights-fact">
            <span>Opening balance</span>
            <strong>{formatCurrency(openingBalance)}</strong>
          </div>

          <div className="insights-fact">
            <span>Net savings from transactions</span>
            <strong className={analytics.savings >= 0 ? 'income' : 'expense'}>
              {formatCurrency(analytics.savings)}
            </strong>
          </div>

          <div className="insights-fact">
            <span>Highest spending category</span>
            <strong>
              {analytics.highestCategory
                ? `${analytics.highestCategory[0]} · ${formatCurrency(analytics.highestCategory[1])}`
                : 'No expense data'}
            </strong>
          </div>

          <div className="insights-fact">
            <span>Recorded transactions</span>
            <strong>{transactions.length}</strong>
          </div>
        </div>

        <div className="insights-observation-list">
          {analytics.insights.map((insight, index) => (
            <article className="insights-observation" key={index}>
              <span className="insights-observation-number">
                {String(index + 1).padStart(2, '0')}
              </span>

              <div>
                <strong>{insight.title}</strong>
                <p>{insight.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

    </div>
  )
}

export default Insights
