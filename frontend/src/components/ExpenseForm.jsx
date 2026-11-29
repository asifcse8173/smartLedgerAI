import { useState, useEffect } from 'react'

function ExpenseForm({ expense, onSave, onCancel, categories }) {
  const [formData, setFormData] = useState({
    merchant: '',
    amount: '',
    category: 'Other',
    date: new Date().toISOString().split('T')[0],
    currency: 'USD',
    notes: ''
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (expense) {
      setFormData({
        merchant: expense.merchant || '',
        amount: expense.amount || '',
        category: expense.category || 'Other',
        date: expense.date || new Date().toISOString().split('T')[0],
        currency: expense.currency || 'USD',
        notes: expense.notes || ''
      })
    }
  }, [expense])

  const validate = () => {
    const newErrors = {}
    if (!formData.merchant.trim()) newErrors.merchant = 'Merchant name is required'
    if (!formData.amount || Number(formData.amount) <= 0) newErrors.amount = 'Valid amount is required'
    if (!formData.date) newErrors.date = 'Date is required'
    if (!categories.includes(formData.category)) newErrors.category = 'Invalid category'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      const expenseData = {
        merchant: formData.merchant.trim(),
        amount: Number(formData.amount),
        category: formData.category,
        date: formData.date,
        currency: formData.currency,
        notes: formData.notes.trim()
      }
      if (expense?.id) {
        await onSave(expense.id, expenseData)
      } else {
        await onSave(expenseData)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-secondary-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-secondary-900">
            {expense?.id ? 'Edit Expense' : 'Add Expense'}
          </h3>
          <button
            onClick={onCancel}
            className="p-2 text-secondary-500 hover:text-secondary-700 rounded-lg hover:bg-secondary-100"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-1">Merchant Name *</label>
            <input
              type="text"
              value={formData.merchant}
              onChange={(e) => handleChange('merchant', e.target.value)}
              className={`input-field ${errors.merchant ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="e.g., Starbucks, Amazon, Uber"
              autoFocus
            />
            {errors.merchant && <p className="mt-1 text-sm text-red-600">{errors.merchant}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">Amount *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                className={`input-field ${errors.amount ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="0.00"
              />
              {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">Currency</label>
              <select
                value={formData.currency}
                onChange={(e) => handleChange('currency', e.target.value)}
                className="input-field"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="INR">INR (₹)</option>
                <option value="CAD">CAD ($)</option>
                <option value="AUD">AUD ($)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-1">Category *</label>
            <select
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className={`input-field ${errors.category ? 'border-red-500 focus:ring-red-500' : ''}`}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">Date *</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => handleChange('date', e.target.value)}
                className={`input-field ${errors.date ? 'border-red-500 focus:ring-red-500' : ''}`}
                max={new Date().toISOString().split('T')[0]}
              />
              {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-1">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              className="input-field"
              rows={3}
              placeholder="Optional notes..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : (expense?.id ? 'Update' : 'Add Expense')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ExpenseForm