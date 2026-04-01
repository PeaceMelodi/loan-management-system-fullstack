const bcrypt = require('bcryptjs')  

const jwt = require('jsonwebtoken') 

const userModel = require('../models/userModel')

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body

        if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' })
    }

    
    const existingUser = await userModel.findByEmail(email)
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' })
    }

    
    const hashedPassword = await bcrypt.hash(password, 10)

    
    const newUser = await userModel.create(name, email, hashedPassword)

    
    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    })

  } catch (error) {
    console.error('Register error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}


exports.login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Check if fields are provided
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' })
    }

    // Find user by email
    const user = await userModel.findByEmail(email)
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    // Generate JWT token (expires in 7 days)
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    // Return user data with token
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })

  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}


exports.getMe = async (req, res) => {
  try {
    
    const user = await userModel.findById(req.userId)
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at
    })

  } catch (error) {
    console.error('GetMe error:', error)
    res.status(500).json({ message: 'Server error' })
  }
}