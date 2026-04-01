'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { API_URL } from '@/lib/api'
import { 
  ArrowLeft, 
  DollarSign, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  User,
  Mail,
  RefreshCw
} from 'lucide-react'

export default function AdminLoanDetail() {
  const router = useRouter()
  const params = useParams()
  const loanId = params.id
  const [loan, setLoan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [updating, setUpdating] = useState(false)

  const user = typeof window !== 'undefined'
    ? JSON.parse(localStorage.getItem('user') || 'null')
    : null

  const token = typeof window !== 'undefined'
    ? localStorage.getItem('token')
    : null

  useEffect(() => {
    if (!user || !token) {
      router.push('/admin/login')
      return
    }
    if (user.role !== 'admin') {
      router.push('/borrower/dashboard')
      return
    }
    
    // Try to load cached data first
    const cachedLoan = localStorage.getItem(`admin_loan_${loanId}`)
    const cachedTime = localStorage.getItem(`admin_loan_${loanId}_time`)
    const now = Date.now()
    
    if (cachedLoan && cachedTime && (now - parseInt(cachedTime) < 30000)) {
      setLoan(JSON.parse(cachedLoan))
      setLoading(false)
      fetchLoan(true)
    } else {
      fetchLoan(false)
    }
  }, [loanId])

  const fetchLoan = async (isBackground = false) => {
    if (!isBackground) {
      setLoading(true)
    } else {
      setRefreshing(true)
    }
    
    try {
      const response = await fetch(`${API_URL}/api/loans/${loanId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (!response.ok) {
        if (response.status === 404) {
          setError('Loan not found')
        } else {
          setError('Failed to load loan')
        }
        return
      }
      
      const data = await response.json()
      const loanData = data.loan
      setLoan(loanData)
      
      // Cache the data
      localStorage.setItem(`admin_loan_${loanId}`, JSON.stringify(loanData))
      localStorage.setItem(`admin_loan_${loanId}_time`, Date.now().toString())
      
    } catch (err) {
      if (!isBackground) setError('Failed to load loan details')
    } finally {
      if (!isBackground) {
        setLoading(false)
      } else {
        setRefreshing(false)
      }
    }
  }

  const handleRefresh = () => {
    fetchLoan(false)
  }

  const updateStatus = async (status) => {
    setUpdating(true)
    try {
      const response = await fetch(`${API_URL}/api/loans/${loanId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      })

      if (response.ok) {
        fetchLoan(false)
      } else {
        const data = await response.json()
        setError(data.message)
        setTimeout(() => setError(null), 3000)
      }
    } catch (err) {
      setError('Failed to update status')
      setTimeout(() => setError(null), 3000)
    } finally {
      setUpdating(false)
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
        <div className="max-w-4xl mx-auto px-4 py-8">
          <p className="text-gray-500 text-sm animate-pulse">Loading loan details...</p>
        </div>
      </>
    )
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
            <AlertCircle size={16} />
            {error}
          </div>
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="mt-4 text-gray-600 hover:text-gray-900 text-sm flex items-center gap-1"
          >
            <ArrowLeft size={14} />
            Back to Dashboard
          </button>
        </div>
      </>
    )
  }

  if (!loan) {
    return (
      <>
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <p className="text-gray-500">Loan not found</p>
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="mt-4 text-gray-600 hover:text-gray-900 text-sm flex items-center gap-1"
          >
            <ArrowLeft size={14} />
            Back to Dashboard
          </button>
        </div>
      </>
    )
  }

  const StatusIcon = getStatusBadge(loan.status).icon

  return (
    <>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="text-gray-600 hover:text-gray-900 text-sm flex items-center gap-1"
          >
            <ArrowLeft size={14} />
            Back
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-3 py-1.5 rounded-lg transition text-xs flex items-center gap-1 disabled:opacity-50"
          >
            <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? '...' : 'Refresh'}
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-6">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Loan Application</h1>
              <p className="text-sm text-gray-500 mt-1">ID: #{loan.id}</p>
            </div>
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${getStatusBadge(loan.status).color} w-fit`}>
              <StatusIcon size={12} />
              {getStatusBadge(loan.status).text}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6">
            <div className="space-y-3 sm:space-y-4">
              <div className="border-b border-gray-100 pb-2 sm:pb-3">
                <p className="text-gray-500 text-xs sm:text-sm mb-1">Borrower</p>
                <div className="flex items-center gap-2">
                  <User size={14} className="text-gray-400" />
                  <p className="font-medium text-gray-900 text-sm sm:text-base">{loan.borrower_name}</p>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Mail size={14} className="text-gray-400" />
                  <p className="text-xs sm:text-sm text-gray-600">{loan.borrower_email}</p>
                </div>
              </div>
              <div className="border-b border-gray-100 pb-2 sm:pb-3">
                <p className="text-gray-500 text-xs sm:text-sm mb-1">Loan Amount</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">${parseFloat(loan.amount).toLocaleString()}</p>
              </div>
              <div className="border-b border-gray-100 pb-2 sm:pb-3">
                <p className="text-gray-500 text-xs sm:text-sm mb-1">Interest Rate</p>
                <p className="text-base sm:text-lg font-semibold text-gray-900">{loan.interest_rate}%</p>
              </div>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <div className="border-b border-gray-100 pb-2 sm:pb-3">
                <p className="text-gray-500 text-xs sm:text-sm mb-1">Term</p>
                <p className="text-base sm:text-lg font-semibold text-gray-900">{loan.term_months} months</p>
              </div>
              <div className="border-b border-gray-100 pb-2 sm:pb-3">
                <p className="text-gray-500 text-xs sm:text-sm mb-1">Purpose</p>
                <p className="text-sm sm:text-base text-gray-700">{loan.purpose || 'Not specified'}</p>
              </div>
              <div className="border-b border-gray-100 pb-2 sm:pb-3">
                <p className="text-gray-500 text-xs sm:text-sm mb-1">Applied On</p>
                <p className="text-sm sm:text-base text-gray-700">{new Date(loan.created_at).toLocaleDateString()}</p>
              </div>
              {loan.approved_at && (
                <div className="border-b border-gray-100 pb-2 sm:pb-3">
                  <p className="text-gray-500 text-xs sm:text-sm mb-1">Approved On</p>
                  <p className="text-sm sm:text-base text-gray-700">{new Date(loan.approved_at).toLocaleDateString()}</p>
                </div>
              )}
            </div>
          </div>

          {loan.status === 'pending' && (
            <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => updateStatus('approved')}
                disabled={updating}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 sm:px-6 py-2 rounded-lg transition disabled:opacity-50 text-sm"
              >
                {updating ? 'Updating...' : 'Approve Loan'}
              </button>
              <button
                onClick={() => updateStatus('rejected')}
                disabled={updating}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold px-5 sm:px-6 py-2 rounded-lg transition disabled:opacity-50 text-sm"
              >
                {updating ? 'Updating...' : 'Reject Loan'}
              </button>
            </div>
          )}

          {loan.status === 'approved' && (
            <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => updateStatus('disbursed')}
                disabled={updating}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 sm:px-6 py-2 rounded-lg transition disabled:opacity-50 text-sm"
              >
                {updating ? 'Updating...' : 'Mark as Disbursed'}
              </button>
            </div>
          )}

          {loan.status === 'disbursed' && (
            <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => updateStatus('repaid')}
                disabled={updating}
                className="bg-gray-600 hover:bg-gray-700 text-white font-semibold px-5 sm:px-6 py-2 rounded-lg transition disabled:opacity-50 text-sm"
              >
                {updating ? 'Updating...' : 'Mark as Repaid'}
              </button>
            </div>
          )}

          {loan.status === 'rejected' && (
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4">
                <p className="text-red-600 text-xs sm:text-sm">This loan application was rejected.</p>
              </div>
            </div>
          )}

          {loan.status === 'repaid' && (
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4">
                <p className="text-green-700 text-xs sm:text-sm">This loan has been fully repaid.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}