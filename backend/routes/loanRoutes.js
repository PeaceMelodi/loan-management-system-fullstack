const router = require('express').Router()

const {
  createLoan,
  getMyLoans,
  getAllLoans,
  getLoanById,
  updateLoanStatus,
  getLoanStats
} = require('../controllers/loanController')


const auth = require('../middleware/auth')


// POST /api/loans → Create a new loan application
router.post('/', auth, createLoan)

// GET /api/loans/my-loans → Get current user's loans
router.get('/my-loans', auth, getMyLoans)

// GET /api/loans/stats → Get dashboard statistics (admin only)
router.get('/stats', auth, getLoanStats)

// GET /api/loans → Get all loans (admin only)
router.get('/', auth, getAllLoans)

// GET /api/loans/:id → Get a single loan by ID
router.get('/:id', auth, getLoanById)

// PATCH /api/loans/:id/status → Update loan status (admin only)
router.patch('/:id/status', auth, updateLoanStatus)

module.exports = router