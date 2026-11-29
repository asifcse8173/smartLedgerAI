import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899']

function StatCard({ title, value, change, icon, color }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-secondary-500 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-secondary-900 mt-1">{value}</p>
          {change && (
            <p className={`text-sm font-medium mt-2 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? '+' : ''}{change.toFixed(1)}% vs last month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

function MonthlyChart({ expenses }) {
  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const data = months.map((month, index) => {
      const monthExpenses = expenses.filter(e => {
        const date = new Date(e.date)
        return date.getMonth() === index
      })
      const total = monthExpenses.reduce((sum, e) => sum + Number(e.amount), 0)
      return { month, total }
    })
    return data
  }, [expenses])

  if (monthlyData.every(d => d.total === 0)) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Monthly Expenses</h3>
        <div className="h-64 flex items-center justify-center text-secondary-400">
          No expense data available
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-secondary-900 mb-4">Monthly Expenses</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={val => `$${val}`} />
            <Tooltip
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
              formatter={(value) => [`$${value.toFixed(2)}`, 'Expenses']}
            />
            <Bar dataKey="total" fill="#22c55e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function CategoryChart({ categoryBreakdown }) {
  if (!categoryBreakdown.length) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Category Breakdown</h3>
        <div className="h-64 flex items-center justify-center text-secondary-400">
          No category data available
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-secondary-900 mb-4">Category Breakdown</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categoryBreakdown}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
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
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function RecentTransactions({ transactions, onViewAll }) {
  if (!transactions.length) {
    return (
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-secondary-900">Recent Transactions</h3>
          <button onClick={onViewAll} className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            View All
          </button>
        </div>
        <div className="text-center py-8 text-secondary-400">
          No transactions yet. Upload a receipt or add manually.
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-secondary-900">Recent Transactions</h3>
        <button onClick={onViewAll} className="text-primary-600 hover:text-primary-700 text-sm font-medium">
          View All
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-secondary-500 text-sm font-medium border-b border-secondary-100">
              <th className="pb-3">Date</th>
              <th className="pb-3">Merchant</th>
              <th className="pb-3">Category</th>
              <th className="pb-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((expense) => (
              <tr key={expense.id} className="border-b border-secondary-50 hover:bg-secondary-50">
                <td className="py-3 text-secondary-600">{new Date(expense.date).toLocaleDateString()}</td>
                <td className="py-3 font-medium text-secondary-900">{expense.merchant}</td>
                <td className="py-3">
                  <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded-full">
                    {expense.category}
                  </span>
                </td>
                <td className="py-3 text-right font-semibold text-secondary-900">${Number(expense.amount).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function BudgetProgress({ monthlyExpenses, budget }) {
  const percentage = budget > 0 ? Math.min((monthlyExpenses / budget) * 100, 100) : 0
  const remaining = budget - monthlyExpenses

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-secondary-900">Monthly Budget</h3>
        <span className="text-sm font-medium text-secondary-600">${monthlyExpenses.toFixed(2)} / ${budget.toFixed(2)}</span>
      </div>
      <div className="h-3 bg-secondary-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            percentage > 90 ? 'bg-red-500' : percentage > 70 ? 'bg-yellow-500' : 'bg-primary-500'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="flex items-center justify-between mt-3 text-sm">
        <span className="text-secondary-500">Spent: {percentage.toFixed(0)}%</span>
        <span className={`font-medium ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {remaining >= 0 ? `Remaining: $${remaining.toFixed(2)}` : `Over budget: $${Math.abs(remaining).toFixed(2)}`}
        </span>
      </div>
    </div>
  )
}

function Dashboard({ expenses, totalExpenses, monthlyExpenses, budget, categoryBreakdown, recentTransactions, loading }) {
  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="card animate-pulse">
            <div className="h-6 bg-secondary-200 rounded w-1/4 mb-4"></div>
            <div className="h-8 bg-secondary-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    )
  }

  const totalChange = 0 // Would calculate from previous period
  const monthlyChange = 0

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Expenses"
          value={`$${totalExpenses.toFixed(2)}`}
          change={totalChange}
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          color="bg-primary-100 text-primary-600"
        />
        <StatCard
          title="This Month"
          value={`$${monthlyExpenses.toFixed(2)}`}
          change={monthlyChange}
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          title="Budget"
          value={`$${budget.toFixed(2)}`}
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}
          color="bg-purple-100 text-purple-600"
        />
        <StatCard
          title="Transactions"
          value={expenses.length}
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
          color="bg-orange-100 text-orange-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyChart expenses={expenses} />
        <CategoryChart categoryBreakdown={categoryBreakdown} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentTransactions
            transactions={recentTransactions}
            onViewAll={() => window.location.hash = '#/transactions'}
          />
        </div>
        <BudgetProgress monthlyExpenses={monthlyExpenses} budget={budget} />
      </div>
    </div>
  )
}

export default Dashboard