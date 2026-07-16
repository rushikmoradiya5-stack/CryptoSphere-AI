import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const ensureDemoUser = async () => {
  const existing = await User.findOne({ email: 'demo@cryptosphere.ai' });
  if (existing) return existing;

  return User.create({
    name: 'Demo Trader',
    email: 'demo@cryptosphere.ai',
    password: 'demo1234',
    usdtBalance: 25000,
    emotionScore: 82
  });
};

// ─────────────────────────────────────
// Generate JWT Token
// ─────────────────────────────────────
const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'cryptosphere_dev_secret_12345';
  return jwt.sign(
    { id },
    secret,
    { expiresIn: '30d' }
  );
};

// ─────────────────────────────────────
// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
// ─────────────────────────────────────
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validate fields
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please fill in all fields');
    }

    // Validate password length
    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters');
    }

    // Check duplicate email
    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('Email already registered');
    }

    // Create user (password auto hashed by User model)
    const user = await User.create({ 
      name, 
      email, 
      password 
    });

    // Send response with token
    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token: generateToken(user._id),
      user: {
        id:           user._id,
        name:         user.name,
        email:        user.email,
        usdtBalance:  user.usdtBalance,
        emotionScore: user.emotionScore,
        createdAt:    user.createdAt
      }
    });

  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────
// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
// ─────────────────────────────────────
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate fields
    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password');
    }

    let user = await User.findOne({ email });
    if (!user && email?.toLowerCase() === 'demo@cryptosphere.ai' && password === 'demo1234') {
      user = await ensureDemoUser();
    }

    if (!user) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    // Check password using User model method
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    // Send response with token
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token: generateToken(user._id),
      user: {
        id:           user._id,
        name:         user.name,
        email:        user.email,
        usdtBalance:  user.usdtBalance,
        emotionScore: user.emotionScore,
        createdAt:    user.createdAt
      }
    });

  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────
// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Protected
// ─────────────────────────────────────
export const getMe = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        id:           req.user._id,
        name:         req.user.name,
        email:        req.user.email,
        usdtBalance:  req.user.usdtBalance,
        emotionScore: req.user.emotionScore,
        createdAt:    req.user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────
// @route   PUT /api/auth/updatepassword
// @desc    Update user password
// @access  Protected
// ─────────────────────────────────────
export const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400);
      throw new Error('Please provide current and new password');
    }

    if (newPassword.length < 6) {
      res.status(400);
      throw new Error('New password must be at least 6 characters');
    }

    // Get user with password
    const user = await User.findById(req.user._id);

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      res.status(401);
      throw new Error('Current password is incorrect');
    }

    // Update password (pre save hook will hash it)
    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully',
      token: generateToken(user._id)
    });

  } catch (error) {
    next(error);
  }
};