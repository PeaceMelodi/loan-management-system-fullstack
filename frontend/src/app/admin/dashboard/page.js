'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { API_URL } from '@/lib/api'
import { 
  DollarSign, 
  Clock, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  TrendingUp,
  RefreshCw,
  Eye,
  User,
  Mail,
  Calendar
} from 'lucide-react'

export default function AdminDashboard() {
  const router = useRouter()
  const [loans, setLoans] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const user = typeof window !== 'undefined'
    ? JSON.parse(localStorage.getItem('user') || 'null')
    : null

  const token = typeof window !== 'undefined'
    ? localStorage.getItem('token')
    : null

  // Check if data is already cached in localStorage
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
    const cachedLoans = localStorage.getItem('admin_loans')
    const cachedStats = localStorage.getItem('admin_stats')
    const cachedTime = localStorage.getItem('admin_cache_time')
    const now = Date.now()
    
    // Use cache if less than 30 seconds old
    if (cachedLoans && cachedStats && cachedTime && (now - parseInt(cachedTime) < 30000)) {
      setLoans(JSON.parse(cachedLoans))
      setStats(JSON.parse(cachedStats))
      setLoading(false)
      // Still fetch in background to update
      fetchData(true)
    } else {
      fetchData(false)
    }
  }, [])

  const fetchData = async (isBackground = false) => {
    if (!isBackground) {
      setLoading(true)
    } else {
      setRefreshing(true)
    }
    
    await Promise.all([fetchLoans(isBackground), fetchStats(isBackground)])
    
    if (!isBackground) {
      setLoading(false)
    } else {
      setRefreshing(false)
    }
  }

  const fetchLoans = async (isBackground) => {
    try {
      const response = await fetch(`${API_URL}/api/loans`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await response.json()
      const loansData = data.loans || []
      setLoans(loansData)
      // Cache the data
      localStorage.setItem('admin_loans', JSON.stringify(loansData))
      localStorage.setItem('admin_cache_time', Date.now().toString())
    } catch (err) {
      if (!isBackground) setError('Failed to load loans')
    }
  }

  const fetchStats = async (isBackground) => {
    try {
      const response = await fetch(`${API_URL}/api/loans/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await response.json()
      const statsData = data.stats
      setStats(statsData)
      localStorage.setItem('admin_stats', JSON.stringify(statsData))
    } catch (err) {
      if (!isBackground) console.error('Failed to load stats')
    }
  }

  const handleRefresh = () => {
    fetchData(false)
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

  const statsCards = [
    { label: 'Total Loans', value: stats?.total_loans || 0, icon: DollarSign, color: 'blue' },
    { label: 'Total Amount', value: `$${parseFloat(stats?.total_amount || 0).toLocaleString()}`, icon: TrendingUp, color: 'green' },
    { label: 'Pending', value: stats?.pending_count || 0, icon: Clock, color: 'yellow' },
    { label: 'Approved', value: stats?.approved_count || 0, icon: CheckCircle, color: 'green' },
    { label: 'Disbursed', value: stats?.disbursed_count || 0, icon: DollarSign, color: 'blue' },
    { label: 'Repaid', value: stats?.repaid_count || 0, icon: CheckCircle, color: 'gray' },
  ]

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
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-500">Welcome back, {user?.name}</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-4 py-2 rounded-lg transition text-sm flex items-center gap-2 justify-center disabled:opacity-50"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm flex items-center gap-2">
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        {/* Stats Cards - Responsive Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          {statsCards.map((stat, idx) => {
            const Icon = stat.icon
            return (
              <div key={idx} className="bg-white border border-gray-200 rounded-xl p-3 sm:p-4 shadow-sm">
                <div className="flex items-center gap-1.5 sm:gap-2 mb-1 sm:mb-2">
                  <Icon size={14} className={`text-${stat.color}-500`} />
                  <span className="text-gray-500 text-xs">{stat.label}</span>
                </div>
                <p className="text-base sm:text-xl font-bold text-gray-900">{stat.value}</p>
              </div>
            )
          })}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm">
          <h2 className="font-semibold text-base sm:text-lg mb-4">Loan Applications</h2>
          
          {loans.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No loan applications yet.</p>
          ) : (
            <>
              {/* Desktop Table View - Hidden on mobile */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-left text-gray-500">
                      <th className="pb-3 font-medium">ID</th>
                      <th className="pb-3 font-medium">Borrower</th>
                      <th className="pb-3 font-medium">Amount</th>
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
                              onClick={() => router.push(`/admin/loans/${loan.id}`)}
                              className="font-mono text-blue-600 hover:text-blue-700 hover:underline cursor-pointer text-xs sm:text-sm"
                            >
                              #{loan.id}
                            </button>
                          </td>
                          <td className="py-3">
                            <div>
                              <p className="font-medium text-gray-900 text-sm">{loan.borrower_name}</p>
                              <p className="text-xs text-gray-400">{loan.borrower_email}</p>
                            </div>
                          </td>
                          <td className="py-3 font-medium text-gray-900">${parseFloat(loan.amount).toLocaleString()}</td>
                          <td className="py-3 text-gray-600">{loan.term_months} months</td>
                          <td className="py-3">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(loan.status).color}`}>
                              <StatusIcon size={10} />
                              {getStatusBadge(loan.status).text}
                            </span>
                          </td>
                          <td className="py-3 text-gray-500 text-xs">{new Date(loan.created_at).toLocaleDateString()}</td>
                          <td className="py-3 text-center">
                            <button
                              onClick={() => router.push(`/admin/loans/${loan.id}`)}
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

              {/* Mobile Card View - Visible only on mobile */}
              <div className="sm:hidden flex flex-col gap-3">
                {loans.map((loan) => {
                  const StatusIcon = getStatusBadge(loan.status).icon
                  return (
                    <div key={loan.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <button
                          onClick={() => router.push(`/admin/loans/${loan.id}`)}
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
                        <div className="flex items-center gap-2">
                          <User size={14} className="text-gray-400" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{loan.borrower_name}</p>
                            <p className="text-xs text-gray-500">{loan.borrower_email}</p>
                          </div>
                        </div>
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
                        <div className="flex items-center gap-2">
                          <Calendar size={12} className="text-gray-400" />
                          <p className="text-xs text-gray-500">Applied: {new Date(loan.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => router.push(`/admin/loans/${loan.id}`)}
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