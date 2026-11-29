import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Transactions from './components/Transactions'
import UploadReceipt from './components/UploadReceipt'
import Analytics from './components/Analytics'
import Settings from './components/Settings'
import { api } from './utils/api'

const PAGES = {
  DASHBOARD: 'dashboard',
  TRANSACTIONS: 'transactions',
  UPLOAD: 'upload',
  ANALYTICS: 'analytics',
  SETTINGS: 'settings'
}

function App() {
  const [currentPage, setCurrentPage] = useState(PAGES.DASHBOARD)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [demoMode, setDemoMode] = useState(true)
  const [budget, setBudget] = useState(2000)

  useEffect(() => {
    checkDemoMode()
    loadExpenses()
  }, [])

  const checkDemoMode = async () => {
    try {
      const response = await api.get('/health')
      if (response.data?.demoMode) {
        setDemoMode(true)
      } else {
        setDemoMode(false)
      }
    } catch {
      setDemoMode(true)
    }
  }

  const loadExpenses = async () => {
    try {
      setLoading(true)
      const response = await api.get('/expenses')
      setExpenses(response.data || [])
      setError(null)
    } catch (err) {
      setError(err.message)
      // Load demo data if API fails
      setExpenses(getDemoExpenses())
    } finally {
      setLoading(false)
    }
  }

  const getDemoExpenses = () => [
    { id: '1', merchant: 'Amazon', amount: 89.99, category: 'Shopping', date: '2024-01-15', currency: 'USD' },
    { id: '2', merchant: 'Starbucks', amount: 5.50, category: 'Food & Dining', date: '2024-01-14', currency: 'USD' },
    { id: '3', merchant: 'Uber', amount: 24.00, category: 'Transport', date: '2024-01-13', currency: 'USD' },
    { id: '4', merchant: 'Netflix', amount: 15.99, category: 'Entertainment', date: '2024-01-10', currency: 'USD' },
    { id: '5', merchant: 'Whole Foods', amount: 127.45, category: 'Groceries', date: '2024-01-08', currency: 'USD' },
    { id: '6', merchant: 'Shell', amount: 45.00, category: 'Transport', date: '2024-01-05', currency: 'USD' },
    { id: '7', merchant: 'Apple Store', amount: 999.00, category: 'Shopping', date: '2024-01-03', currency: 'USD' },
    { id: '8', merchant: 'Local Restaurant', amount: 67.30, category: 'Food & Dining', date: '2024-01-01', currency: 'USD' },
  ]

  const addExpense = async (expense) => {
    try {
      const response = await api.post('/expenses', expense)
      setExpenses(prev => [response.data, ...prev])
      return response.data
    } catch (err) {
      // Demo mode: add locally
      const newExpense = { ...expense, id: Date.now().toString() }
      setExpenses(prev => [newExpense, ...prev])
      return newExpense
    }
  }

  const updateExpense = async (id, expense) => {
    try {
      const response = await api.put(`/expenses/${id}`, expense)
      setExpenses(prev => prev.map(e => e.id === id ? response.data : e))
      return response.data
    } catch (err) {
      // Demo mode: update locally
      setExpenses(prev => prev.map(e => e.id === id ? { ...expense, id } : e))
      return { ...expense, id }
    }
  }

  const deleteExpense = async (id) => {
    try {
      await api.delete(`/expenses/${id}`)
      setExpenses(prev => prev.filter(e => e.id !== id))
    } catch (err) {
      // Demo mode: delete locally
      setExpenses(prev => prev.filter(e => e.id !== id))
    }
  }

  const handleReceiptUpload = async (file) => {
    try {
      const formData = new FormData()
      formData.append('receipt', file)

      const response = await api.post('/receipts/extract', formData)
      return response.data
    } catch (err) {
      // Demo mode: return mock extraction
      return getMockExtraction(file.name)
    }
  }

  const getMockExtraction = (fileName) => ({
    merchant: fileName.includes('starbucks') ? 'Starbucks' :
              fileName.includes('amazon') ? 'Amazon' :
              fileName.includes('uber') ? 'Uber' : 'Merchant Name',
    amount: fileName.includes('starbucks') ? 5.50 :
            fileName.includes('amazon') ? 89.99 :
            fileName.includes('uber') ? 24.00 : 42.50,
    category: fileName.includes('starbucks') ? 'Food & Dining' :
              fileName.includes('amazon') ? 'Shopping' :
              fileName.includes('uber') ? 'Transport' : 'Other',
    date: new Date().toISOString().split('T')[0],
    currency: 'USD',
    confidence: 0.92
  })

  const getTotalExpenses = () => {
    return expenses.reduce((sum, e) => sum + Number(e.amount), 0)
  }

  const getMonthlyExpenses = () => {
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    return expenses
      .filter(e => {
        const date = new Date(e.date)
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear
      })
      .reduce((sum, e) => sum + Number(e.amount), 0)
  }

  const getCategoryBreakdown = () => {
    const breakdown = {}
    expenses.forEach(e => {
      breakdown[e.category] = (breakdown[e.category] || 0) + Number(e.amount)
    })
    return Object.entries(breakdown).map(([category, amount]) => ({ category, amount }))
  }

  const getRecentTransactions = (limit = 5) => {
    return [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, limit)
  }

  const pageComponents = {
    [PAGES.DASHBOARD]: <Dashboard
      expenses={expenses}
      totalExpenses={getTotalExpenses()}
      monthlyExpenses={getMonthlyExpenses()}
      budget={budget}
      categoryBreakdown={getCategoryBreakdown()}
      recentTransactions={getRecentTransactions()}
      loading={loading}
    />,
    [PAGES.TRANSACTIONS]: <Transactions
      expenses={expenses}
      onAdd={addExpense}
      onUpdate={updateExpense}
      onDelete={deleteExpense}
      loading={loading}
    />,
    [PAGES.UPLOAD]: <UploadReceipt
      onUpload={handleReceiptUpload}
      onSave={addExpense}
      demoMode={demoMode}
    />,
    [PAGES.ANALYTICS]: <Analytics
      expenses={expenses}
      categoryBreakdown={getCategoryBreakdown()}
    />,
    [PAGES.SETTINGS]: <Settings
      budget={budget}
      onBudgetChange={setBudget}
      demoMode={demoMode}
    />
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <Sidebar
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <header className="bg-white border-b border-secondary-200 px-4 py-4 lg:px-8 sticky top-0 z-40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-secondary-100"
                aria-label="Open menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className="text-xl font-bold text-secondary-900">SmartLedger AI</h1>
              {demoMode && (
                <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                  Demo Mode
                </span>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}
          {pageComponents[currentPage]}
        </main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  )
}

export default App