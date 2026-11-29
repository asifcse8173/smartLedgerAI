import { useMemo } from 'react'
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts'

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899']

function Analytics({ expenses, categoryBreakdown }) {
  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return months.map((month, index) => {
      const monthExpenses = expenses.filter(e => {
        const date = new Date(e.date)
        return date.getMonth() === index
      })
      const total = monthExpenses.reduce((sum, e) => sum + Number(e.amount), 0)
      const byCategory = {}
      monthExpenses.forEach(e => {
        byCategory[e.category] = (byCategory[e.category] || 0) + Number(e.amount)
      })
      return { month, total, ...byCategory }
    })
  }, [expenses])

  const weeklyData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const now = new Date()
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - now.getDay() + 1)

    return days.map((day, index) => {
      const date = new Date(startOfWeek)
      date.setDate(startOfWeek.getDate() + index)
      const dayExpenses = expenses.filter(e => {
        const expenseDate = new Date(e.date)
        return expenseDate.toDateString() === date.toDateString()
      })
      const total = dayExpenses.reduce((sum, e) => sum + Number(e.amount), 0)
      return { day, total, date: date.toISOString().split('T')[0] }
    })
  }, [expenses])

  const categoryTrendData = useMemo(() => {
    const categories = [...new Set(expenses.map(e => e.category))]
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    return months.map((month, monthIndex) => {
      const data = { month }
      categories.forEach((cat, catIndex) => {
        const catExpenses = expenses.filter(e => {
          const date = new Date(e.date)
          return date.getMonth() === monthIndex && e.category === cat
        })
        data[cat] = catExpenses.reduce((sum, e) => sum + Number(e.amount), 0)
      })
      return data
    })
  }, [expenses])

  const topMerchants = useMemo(() => {
    const merchantTotals = {}
    expenses.forEach(e => {
      merchantTotals[e.merchant] = (merchantTotals[e.merchant] || 0) + Number(e.amount)
    })
    return Object.entries(merchantTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([merchant, amount]) => ({ merchant, amount }))
  }, [expenses])

  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0)
  const avgMonthly = expenses.length ? totalExpenses / Math.max(1, new Set(expenses.map(e => new Date(e.date).getMonth())).size) : 0
  const avgPerTransaction = expenses.length ? totalExpenses / expenses.length : 0

  if (!expenses.length) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-secondary-900">Analytics</h2>
          <p className="text-secondary-500 mt-1">Insights into your spending patterns</p>
        </div>
        <div className="card text-center py-16">
          <svg className="mx-auto h-16 w-16 text-secondary-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-secondary-900">No Data Yet</h3>
          <p className="mt-2 text-secondary-500">Add some expenses to see analytics and insights</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-secondary-900">Analytics</h2>
        <p className="text-secondary-500 mt-1">Insights into your spending patterns</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <p className="text-secondary-500 text-sm">Total Expenses</p>
          <p className="text-3xl font-bold text-secondary-900 mt-1">${totalExpenses.toFixed(2)}</p>
        </div>
        <div className="card">
          <p className="text-secondary-500 text-sm">Avg. Monthly</p>
          <p className="text-3xl font-bold text-secondary-900 mt-1">${avgMonthly.toFixed(2)}</p>
        </div>
        <div className="card">
          <p className="text-secondary-500 text-sm">Avg. Per Transaction</p>
          <p className="text-3xl font-bold text-secondary-900 mt-1">${avgPerTransaction.toFixed(2)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Monthly Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorPrimary" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={val => `$${val}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                  formatter={(value) => [`$${value.toFixed(2)}`, 'Total']}
                />
                <Area type="monotone" dataKey="total" stroke="#22c55e" fillOpacity={1} fill="url(#colorPrimary)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Weekly Spending</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={val => `$${val}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                  formatter={(value) => [`$${value.toFixed(2)}`, 'Spent']}
                />
                <Bar dataKey="total" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Category Breakdown</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={110}
                  dataKey="amount"
                  nameKey="category"
                  label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {categoryBreakdown.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                  formatter={(value) => [`$${value.toFixed(2)}`, 'Amount']}
                />
                <Legend layout="vertical" align="right" verticalAlign="middle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Category Trends (6 Months)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={categoryTrendData.slice(-6)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={val => `$${val}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                  formatter={(value) => [`$${value.toFixed(2)}`, 'Amount']}
                />
                <Legend layout="vertical" align="right" verticalAlign="middle" />
                {categoryBreakdown.slice(0, 5).map((cat, index) => (
                  <Line
                    key={cat.category}
                    type="monotone"
                    dataKey={cat.category}
                    stroke={COLORS[index % COLORS.length]}
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Top Merchants</h3>
        <div className="space-y-3">
          {topMerchants.length === 0 ? (
            <p className="text-secondary-500 text-center py-8">No merchant data available</p>
          ) : (
            topMerchants.map((item, index) => (
              <div key={item.merchant} className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-medium text-secondary-900">{item.merchant}</p>
                    <p className="text-sm text-secondary-500">${item.amount.toFixed(2)} total</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-secondary-900">${item.amount.toFixed(2)}</p>
                  <p className="text-sm text-secondary-500">
                    {((item.amount / totalExpenses) * 100).toFixed(1)}% of total
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default Analytics