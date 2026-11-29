import { useState } from 'react'

function Settings({ budget, onBudgetChange, demoMode }) {
  const [budgetValue, setBudgetValue] = useState(budget)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleBudgetSave = async () => {
    setSaving(true)
    try {
      onBudgetChange(Number(budgetValue))
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-secondary-900">Settings</h2>
        <p className="text-secondary-500 mt-1">Manage your preferences</p>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-secondary-900 mb-6">Budget Settings</h3>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">Monthly Budget</label>
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-500">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={budgetValue}
                  onChange={(e) => setBudgetValue(e.target.value || 0)}
                  className="input-field pl-8"
                  placeholder="2000.00"
                />
              </div>
              <button
                onClick={handleBudgetSave}
                disabled={saving}
                className="btn-primary whitespace-nowrap"
              >
                {saving ? 'Saving...' : 'Save Budget'}
              </button>
              {saved && (
                <span className="text-green-600 text-sm font-medium">Saved!</span>
              )}
            </div>
            <p className="mt-2 text-sm text-secondary-500">Set your monthly spending limit to track budget progress on the dashboard.</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-secondary-900 mb-6">Application Info</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div>
              <p className="font-medium text-secondary-900">Version</p>
              <p className="text-sm text-secondary-500">1.0.0 (Hackathon MVP)</p>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div>
              <p className="font-medium text-secondary-900">Mode</p>
              <p className="text-sm text-secondary-500">{demoMode ? 'Demo Mode (Offline)' : 'Connected to AWS'}</p>
            </div>
            {demoMode && (
              <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                Offline
              </span>
            )}
          </div>
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div>
              <p className="font-medium text-secondary-900">Data Storage</p>
              <p className="text-sm text-secondary-500">{demoMode ? 'Local Storage (Browser)' : 'Amazon DynamoDB'}</p>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div>
              <p className="font-medium text-secondary-900">AI Provider</p>
              <p className="text-sm text-secondary-500">{demoMode ? 'Mock AI (Simulated)' : 'Amazon Bedrock'}</p>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div>
              <p className="font-medium text-secondary-900">Receipt Storage</p>
              <p className="text-sm text-secondary-500">{demoMode ? 'Not Stored (Demo)' : 'Amazon S3 (Private)'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-secondary-900 mb-6">Data Management</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div>
              <p className="font-medium text-secondary-900">Export Data</p>
              <p className="text-sm text-secondary-500">Download all expenses as CSV</p>
            </div>
            <button className="btn-secondary">Export CSV</button>
          </div>
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div>
              <p className="font-medium text-secondary-900">Clear All Data</p>
              <p className="text-sm text-secondary-500">Permanently delete all expenses</p>
            </div>
            <button className="btn-danger">Clear Data</button>
          </div>
        </div>
      </div>

      <div className="card border-red-200">
        <h3 className="text-lg font-semibold text-secondary-900 mb-6 text-red-700">Danger Zone</h3>
        <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
          <div>
            <p className="font-medium text-red-900">Reset Application</p>
            <p className="text-sm text-red-600">Clear all data and reset to initial state</p>
          </div>
          <button className="btn-danger">Reset App</button>
        </div>
      </div>
    </div>
  )
}

export default Settings