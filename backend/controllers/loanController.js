const loanModel = require('../models/loanModel')

exports.createLoan = async (req, res) => {
  try {
    const { amount, interestRate, termMonths, purpose } = req.body
    const userId = req.userId 

    
    if (!amount || !interestRate || !termMonths) {
      return res.status(400).json({ 
        message: 'Amount, interest rate, and term months are required' 
      })
    }

    
    if (amount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' })
    }

    
    const newLoan = await loanModel.create(
      userId, 
      amount, 
      interestRate, 
      termMonths, 
      purpose || ''
    )

    res.status(201).json({
      message: 'Loan application submitted successfully',
      loan: newLoan
    })

  } catch (error) {
    console.error('Create loan error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}


exports.getMyLoans = async (req, res) => {
  try {
    const userId = req.userId
    const loans = await loanModel.getByUserId(userId)

    res.json({
      count: loans.length,
      loans
    })

  } catch (error) {
    console.error('Get my loans error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}


// Admin sees all loans in the system
exports.getAllLoans = async (req, res) => {
  try {
        
    const loans = await loanModel.getAllLoans()

    res.json({
      count: loans.length,
      loans
    })

  } catch (error) {
    console.error('Get all loans error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}


// Get details of one loan
exports.getLoanById = async (req, res) => {
  try {
    const loanId = parseInt(req.params.id)
    const userId = req.userId
    const userRole = req.userRole

    // Get the loan
    const loan = await loanModel.getById(loanId)

    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' })
    }

    // Check if user owns this loan OR is admin
    if (loan.user_id !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: 'Access denied' })
    }

    res.json({ loan })

  } catch (error) {
    console.error('Get loan by ID error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}

exports.updateLoanStatus = async (req, res) => {
  try {
    const loanId = parseInt(req.params.id)
    const { status } = req.body
    const adminId = req.userId
    const userRole = req.userRole

    // Check if user is admin
    if (userRole !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' })
    }

    // Validate status
    const validStatuses = ['pending', 'approved', 'rejected', 'disbursed', 'repaid']
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: `Status must be one of: ${validStatuses.join(', ')}` 
      })
    }

    // Check if loan exists
    const existingLoan = await loanModel.getById(loanId)
    if (!existingLoan) {
      return res.status(404).json({ message: 'Loan not found' })
    }

    // Update the loan status
    const updatedLoan = await loanModel.updateStatus(loanId, status, adminId)

    res.json({
      message: `Loan status updated to ${status}`,
      loan: updatedLoan
    })

  } catch (error) {
    console.error('Update loan status error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}


exports.getLoanStats = async (req, res) => {
  try {
    const userRole = req.userRole

    // Check if user is admin
    if (userRole !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' })
    }

    const stats = await loanModel.getStats()

    res.json({ stats })

  } catch (error) {
    console.error('Get loan stats error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}