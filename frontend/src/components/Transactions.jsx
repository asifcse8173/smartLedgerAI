import { useState, useMemo } from 'react'
import ExpenseForm from './ExpenseForm'

const CATEGORIES = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Entertainment',
  'Groceries',
  'Health & Fitness',
  'Utilities',
  'Travel',
  'Education',
  'Other'
]

function Transactions({ expenses, onAdd, onUpdate, onDelete, loading }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortField, setSortField] = useState('date')
  const [sortDirection, setSortDirection] = useState('desc')
  const [editingId, setEditingId] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter(expense => {
        const matchesSearch = expense.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
          expense.category.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesCategory = selectedCategory === 'all' || expense.category === selectedCategory
        return matchesSearch && matchesCategory
      })
      .sort((a, b) => {
        let aVal = a[sortField]
        let bVal = b[sortField]
        if (sortField === 'amount') {
          aVal = Number(aVal)
          bVal = Number(bVal)
        } else if (sortField === 'date') {
          aVal = new Date(aVal).getTime()
          bVal = new Date(bVal).getTime()
        }
        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1
        return 0
      })
  }, [expenses, searchTerm, selectedCategory, sortField, sortDirection])

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const handleEdit = (expense) => {
    setEditingId(expense.id)
  }

  const handleSave = async (id, updatedExpense) => {
    await onUpdate(id, updatedExpense)
    setEditingId(null)
  }

  const handleCancel = () => {
    setEditingId(null)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      await onDelete(id)
    }
  }

  const handleAddExpense = async (expense) => {
    await onAdd(expense)
    setShowAddForm(false)
  }

  if (loading) {
    return (
      <div className="card">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-secondary-200 rounded w-1/4"></div>
          <div className="h-48 bg-secondary-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-secondary-900">Transactions</h2>
          <p className="text-secondary-500 mt-1">Manage your expenses</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn-primary w-full sm:w-auto"
        >
          <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Expense
        </button>
      </div>

      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input-field"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-secondary-500 text-sm font-medium border-b border-secondary-100">
                <th className="pb-3 pr-4 cursor-pointer hover:text-secondary-700" onClick={() => handleSort('date')}>
                  Date
                  {sortField === 'date' && (
                    <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                  )}
                </th>
                <th className="pb-3 pr-4 cursor-pointer hover:text-secondary-700" onClick={() => handleSort('merchant')}>
                  Merchant
                  {sortField === 'merchant' && (
                    <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                  )}
                </th>
                <th className="pb-3 pr-4 cursor-pointer hover:text-secondary-700" onClick={() => handleSort('category')}>
                  Category
                  {sortField === 'category' && (
                    <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                  )}
                </th>
                <th className="pb-3 pr-4 text-right cursor-pointer hover:text-secondary-700" onClick={() => handleSort('amount')}>
                  Amount
                  {sortField === 'amount' && (
                    <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                  )}
                </th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-secondary-400">
                    {expenses.length === 0 ? 'No transactions yet. Add your first expense!' : 'No matching transactions found.'}
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((expense) => (
                  <tr key={expense.id} className="border-b border-secondary-50 hover:bg-secondary-50">
                    <td className="py-4 pr-4 text-secondary-600">{new Date(expense.date).toLocaleDateString()}</td>
                    <td className="py-4 pr-4 font-medium text-secondary-900">{expense.merchant}</td>
                    <td className="py-4 pr-4">
                      <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded-full">
                        {expense.category}
                      </span>
                    </td>
                    <td className="py-4 pr-4 text-right font-semibold text-secondary-900">${Number(expense.amount).toFixed(2)}</td>
                    <td className="py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {editingId === expense.id ? (
                          <>
                            <button
                              onClick={() => handleCancel()}
                              className="p-2 text-secondary-500 hover:text-secondary-700 rounded-lg hover:bg-secondary-100"
                              aria-label="Cancel"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEdit(expense)}
                              className="p-2 text-primary-600 hover:text-primary-700 rounded-lg hover:bg-primary-50"
                              aria-label="Edit"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDelete(expense.id)}
                              className="p-2 text-red-600 hover:text-red-700 rounded-lg hover:bg-red-50"
                              aria-label="Delete"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filteredExpenses.length > 0 && (
          <div className="mt-4 pt-4 border-t border-secondary-100 flex items-center justify-between text-sm text-secondary-500">
            <span>Showing {filteredExpenses.length} of {expenses.length} transactions</span>
          </div>
        )}
      </div>

      {showAddForm && (
        <ExpenseForm
          onSave={handleAddExpense}
          onCancel={() => setShowAddForm(false)}
          categories={CATEGORIES}
        />
      )}

      {editingId && (
        <ExpenseForm
          expense={expenses.find(e => e.id === editingId)}
          onSave={handleSave}
          onCancel={handleCancel}
          categories={CATEGORIES}
        />
      )}
    </div>
  )
}

export default Transactions