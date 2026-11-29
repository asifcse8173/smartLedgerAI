import { useState, useRef } from 'react'
import ExpenseForm from './ExpenseForm'

function UploadReceipt({ onUpload, onSave, demoMode }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [extractedData, setExtractedData] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [showVerification, setShowVerification] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      if (!selectedFile.type.startsWith('image/')) {
        setError('Please select an image file')
        return
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB')
        return
      }
      setError(null)
      setFile(selectedFile)
      setPreview(URL.createObjectURL(selectedFile))
      setExtractedData(null)
      setShowVerification(false)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.currentTarget.classList.add('border-primary-500', 'bg-primary-50')
  }

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50')
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) {
      handleFileSelect({ target: { files: [droppedFile] } })
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    setError(null)
    try {
      const data = await onUpload(file)
      setExtractedData(data)
      setShowVerification(true)
    } catch (err) {
      setError(err.message || 'Failed to extract data from receipt')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (verifiedData) => {
    try {
      await onSave(verifiedData)
      // Reset form
      setFile(null)
      setPreview(null)
      setExtractedData(null)
      setShowVerification(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (err) {
      setError(err.message || 'Failed to save expense')
    }
  }

  const handleCancel = () => {
    setFile(null)
    setPreview(null)
    setExtractedData(null)
    setShowVerification(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const formatCurrency = (amount, currency) => {
    const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹', CAD: '$', AUD: '$' }
    return `${symbols[currency] || '$'}${Number(amount).toFixed(2)}`
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-secondary-900">Upload Receipt</h2>
        <p className="text-secondary-500 mt-1">Extract expense data from receipt images using AI</p>
        {demoMode && (
          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 text-sm">
            <strong>Demo Mode:</strong> AI extraction is simulated. Upload any image to see mock data.
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {!showVerification ? (
        <div className="card">
          {preview ? (
            <div className="space-y-4">
              <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-secondary-100">
                <img src={preview} alt="Receipt preview" className="w-full h-full object-cover" />
                <button
                  onClick={handleCancel}
                  className="absolute top-3 right-3 p-2 bg-black/50 text-white rounded-full hover:bg-black/70"
                  aria-label="Remove image"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="btn-primary flex-1"
                >
                  {uploading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Extracting...
                    </span>
                  ) : (
                    'Extract & Verify'
                  )}
                </button>
                <button
                  onClick={handleCancel}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div
              ref={fileInputRef}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className="border-2 border-dashed border-secondary-300 rounded-xl p-12 text-center hover:border-primary-400 hover:bg-primary-50 transition-colors cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                id="receipt-upload"
              />
              <label htmlFor="receipt-upload" className="cursor-pointer">
                <svg className="mx-auto h-12 w-12 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <p className="mt-4 text-secondary-600">Drag & drop a receipt image, or click to browse</p>
                <p className="mt-1 text-sm text-secondary-400">Supports JPG, PNG up to 10MB</p>
              </label>
            </div>
          )}
        </div>
      ) : (
        <div className="card">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-secondary-900 mb-2">Verify Extracted Information</h3>
            <p className="text-secondary-500 text-sm">Review and edit the AI-extracted data before saving</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 bg-secondary-50 rounded-lg">
            <div>
              <p className="text-xs font-medium text-secondary-500 uppercase tracking-wider">Original Image</p>
              <div className="mt-2 aspect-[4/3] rounded-lg overflow-hidden bg-secondary-100">
                <img src={preview} alt="Receipt preview" className="w-full h-full object-cover" />
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-secondary-500 uppercase tracking-wider">AI Confidence</p>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex-1 h-2 bg-secondary-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-500 rounded-full transition-all"
                    style={{ width: `${(extractedData?.confidence || 0.9) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-secondary-700">
                  {(extractedData?.confidence || 0.9) * 100}%
                </span>
              </div>
              <p className="mt-2 text-sm text-secondary-500">
                {extractedData?.confidence > 0.8 ? 'High confidence extraction' : 'Please review carefully'}
              </p>
            </div>
          </div>

          <ExpenseForm
            expense={extractedData}
            onSave={handleSave}
            onCancel={() => setShowVerification(false)}
            categories={[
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
            ]}
          />
        </div>
      )}
    </div>
  )
}

export default UploadReceipt