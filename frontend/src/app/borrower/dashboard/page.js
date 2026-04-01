'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { API_URL } from '@/lib/api'
import { 
  Plus, 
  Eye, 
  DollarSign, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react'

export default function BorrowerDashboard() {
  const router = useRouter()
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState(null)
  const [formData, setFormData] = useState({
    amount: '',
    interestRate: '',
    termMonths: '',
    purpose: ''
  })

  const user = typeof window !== 'undefined'
    ? JSON.parse(localStorage.getItem('user') || 'null')
    : null

  const token = typeof window !== 'undefined'
    ? localStorage.getItem('token')
    : null

  useEffect(() => {
    if (!user || !token) {
      router.push('/borrower/login')
      return
    }
    if (user.role !== 'borrower') {
      router.push('/admin/dashboard')
      return
    }
    
    // Try to load cached data first
    const cachedLoans = localStorage.getItem('borrower_loans')
    const cachedTime = localStorage.getItem('borrower_cache_time')
    const now = Date.now()
    
    if (cachedLoans && cachedTime && (now - parseInt(cachedTime) < 30000)) {
      setLoans(JSON.parse(cachedLoans))
      setLoading(false)
      fetchLoans(true)
    } else {
      fetchLoans(false)
    }
  }, [])

  const fetchLoans = async (isBackground = false) => {
    if (!isBackground) {
      setLoading(true)
    } else {
      setRefreshing(true)
    }
    
    try {
      const response = await fetch(`${API_URL}/api/loans/my-loans`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await response.json()
      const loansData = data.loans || []
      setLoans(loansData)
      localStorage.setItem('borrower_loans', JSON.stringify(loansData))
      localStorage.setItem('borrower_cache_time', Date.now().toString())
    } catch (err) {
      if (!isBackground) setError('Failed to load loans')
    } finally {
      if (!isBackground) {
        setLoading(false)
      } else {
        setRefreshing(false)
      }
    }
  }

  const handleRefresh = () => {
    fetchLoans(false)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      const response = await fetch(`${API_URL}/api/loans`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: parseFloat(formData.amount),
          interestRate: parseFloat(formData.interestRate),
          termMonths: parseInt(formData.termMonths),
          purpose: formData.purpose
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message)
        return
      }

      setMessage('Loan application submitted successfully!')
      setShowForm(false)
      setFormData({ amount: '', interestRate: '', termMonths: '', purpose: '' })
      fetchLoans(false)
      setTimeout(() => setMessage(null), 3000)
    } catch (err) {
      setError('Failed to submit application')
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return { color: 'bg-yellow-100 text-yellow-700', icon: Clock, text: 'Pending' }
      case 'approved':
        return { color: 'bg-green-100 text-green-700', icon: CheckCircle, text: 'Approved' }
      case 'rejected':
        return { color: 'bg-red-100 text-red-700', icon: XCircle, text: 'Rejected' }
      case 'disbursed':
        return { color: 'bg-blue-100 text-blue-700', icon: DollarSign, text: 'Disbursed' }
      case 'repaid':
        return { color: 'bg-gray-100 text-gray-700', icon: CheckCircle, text: 'Repaid' }
      default:
        return { color: 'bg-gray-100 text-gray-700', icon: Clock, text: status }
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-8">
          <p className="text-gray-500 text-sm animate-pulse">Loading dashboard...</p>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">My Loans</h1>
            <p className="text-sm text-gray-500">Welcome back, {user?.name}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-4 py-2.5 rounded-lg transition text-sm flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg transition text-sm flex items-center gap-2"
            >
              <Plus size={16} />
              Apply
            </button>
          </div>
        </div>

        {message && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm flex items-center gap-2">
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        {showForm && (
          <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6 shadow-sm">
            <h2 className="font-semibold text-lg mb-4">Apply for a Loan</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-gray-700 text-sm font-medium mb-1 block">Amount ($)</label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  placeholder="5000"
                  required
                  min="1"
                  className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
              <div>
                <label className="text-gray-700 text-sm font-medium mb-1 block">Interest Rate (%)</label>
                <input
                  type="number"
                  name="interestRate"
                  value={formData.interestRate}
                  onChange={handleChange}
                  placeholder="10"
                  required
                  min="0"
                  step="0.1"
                  className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
              <div>
                <label className="text-gray-700 text-sm font-medium mb-1 block">Term (months)</label>
                <input
                  type="number"
                  name="termMonths"
                  value={formData.termMonths}
                  onChange={handleChange}
                  placeholder="12"
                  required
                  min="1"
                  className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
              <div>
                <label className="text-gray-700 text-sm font-medium mb-1 block">Purpose</label>
                <textarea
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleChange}
                  placeholder="Business expansion, education, etc."
                  rows="2"
                  className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-lg transition disabled:opacity-50 text-sm"
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold px-5 py-2 rounded-lg transition text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm">
          <h2 className="font-semibold text-base sm:text-lg mb-4">Loan Applications</h2>
          
          {loans.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">
              No loan applications yet. Click "Apply for Loan" to get started.
            </p>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-left text-gray-500">
                      <th className="pb-3 font-medium">ID</th>
                      <th className="pb-3 font-medium">Amount</th>
                      <th className="pb-3 font-medium">Interest</th>
                      <th className="pb-3 font-medium">Term</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Applied</th>
                      <th className="pb-3 font-medium text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loans.map((loan) => {
                      const StatusIcon = getStatusBadge(loan.status).icon
                      return (
                        <tr key={loan.id} className="border-b border-gray-100">
                          <td className="py-3">
                            <button
                              onClick={() => router.push(`/borrower/loans/${loan.id}`)}
                              className="font-mono text-blue-600 hover:text-blue-700 hover:underline cursor-pointer text-xs sm:text-sm"
                            >
                              #{loan.id}
                            </button>
                          </td>
                          <td className="py-3 font-medium text-gray-900">${parseFloat(loan.amount).toLocaleString()}</td>
                          <td className="py-3 text-gray-600">{loan.interest_rate}%</td>
                          <td className="py-3 text-gray-600">{loan.term_months} mo</td>
                          <td className="py-3">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(loan.status).color}`}>
                              <StatusIcon size={10} />
                              {getStatusBadge(loan.status).text}
                            </span>
                          </td>
                          <td className="py-3 text-gray-500 text-xs">{new Date(loan.created_at).toLocaleDateString()}</td>
                          <td className="py-3 text-center">
                            <button
                              onClick={() => router.push(`/borrower/loans/${loan.id}`)}
                              className="inline-flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition shadow-sm"
                            >
                              <Eye size={12} />
                              View
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="sm:hidden flex flex-col gap-3">
                {loans.map((loan) => {
                  const StatusIcon = getStatusBadge(loan.status).icon
                  return (
                    <div key={loan.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <button
                          onClick={() => router.push(`/borrower/loans/${loan.id}`)}
                          className="font-mono text-blue-600 font-medium text-sm"
                        >
                          #{loan.id}
                        </button>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(loan.status).color}`}>
                          <StatusIcon size={10} />
                          {getStatusBadge(loan.status).text}
                        </span>
                      </div>
                      
                      <div className="space-y-2 mb-3">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-gray-500 text-xs">Amount</p>
                            <p className="text-base font-bold text-gray-900">${parseFloat(loan.amount).toLocaleString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-gray-500 text-xs">Term</p>
                            <p className="text-sm font-medium text-gray-900">{loan.term_months} months</p>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-gray-500 text-xs">Interest Rate</p>
                            <p className="text-sm font-medium text-gray-900">{loan.interest_rate}%</p>
                          </div>
                          <div className="text-right">
                            <p className="text-gray-500 text-xs">Applied</p>
                            <p className="text-xs text-gray-500">{new Date(loan.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                        {loan.purpose && (
                          <div>
                            <p className="text-gray-500 text-xs">Purpose</p>
                            <p className="text-sm text-gray-700">{loan.purpose}</p>
                          </div>
                        )}
                      </div>
                      
                      <button
                        onClick={() => router.push(`/borrower/loans/${loan.id}`)}
                        className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 rounded-lg transition text-sm flex items-center justify-center gap-2 shadow-sm"
                      >
                        <Eye size={14} />
                        View Details
                      </button>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}