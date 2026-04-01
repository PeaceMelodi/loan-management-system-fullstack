'use client'
import Link from 'next/link'
import { Users, Shield } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Loan Management System
        </h1>
        <p className="text-gray-600 mb-8">
          Apply for loans, track your applications, and manage repayments.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/borrower/login"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition flex items-center justify-center gap-2"
          >
            <Users size={18} />
            Borrower Login
          </Link>
          <Link
            href="/admin/login"
            className="bg-gray-800 hover:bg-gray-900 text-white font-semibold px-6 py-3 rounded-lg transition flex items-center justify-center gap-2"
          >
            <Shield size={18} />
            Admin Login
          </Link>
        </div>
        
        <div className="mt-8 text-sm text-gray-500">
          <p>New borrower? <Link href="/borrower/register" className="text-blue-600 hover:underline">Create an account</Link></p>
        </div>
      </div>
    </div>
  )
}