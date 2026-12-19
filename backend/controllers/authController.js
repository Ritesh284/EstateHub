const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { isValidEmail, isValidPhone } = require('../utils/validators');

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  createdAt: user.createdAt,
});

// @desc    Register a new Customer or Owner/Agent account
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  const { name, email, phone, password, confirmPassword, role } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    res.status(400);
    throw new Error('Please provide your full name (at least 2 characters).');
  }

  if (!isValidEmail(email)) {
    res.status(400);
    throw new Error('Please provide a valid email address.');
  }

  if (!isValidPhone(phone)) {
    res.status(400);
    throw new Error('Please provide a valid phone number.');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters long.');
  }

  if (!confirmPassword || typeof confirmPassword !== 'string' || password !== confirmPassword) {
    res.status(400);
    throw new Error('Password and confirm password do not match.');
  }

  // Admin can NEVER be created via public registration.
  const normalizedRole = typeof role === 'string' ? role.trim().toLowerCase() : 'customer';
  if (normalizedRole === 'admin') {
    res.status(403);
    throw new Error('Admin accounts cannot be created through public registration.');
  }

  if (!['customer', 'owner'].includes(normalizedRole)) {
    res.status(400);
    throw new Error('Role must be either "customer" or "owner".');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    res.status(409);
    throw new Error('An account with this email already exists.');
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    password,
    role: normalizedRole,
  });

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token: generateToken(user._id),
    user: formatUser(user),
  });
};

// @desc    Authenticate user and return JWT
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!isValidEmail(email) || !password) {
    res.status(400);
    throw new Error('Please provide both a valid email and password.');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password.');
  }

  res.json({
    success: true,
    message: 'Signed in successfully.',
    token: generateToken(user._id),
    user: formatUser(user),
  });
};

// @desc    Get currently signed-in user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  res.json({
    success: true,
    user: formatUser(req.user),
  });
};

// @desc    Update current user profile (name and phone only; never role)
// @route   PUT /api/auth/me
// @access  Private
const updateProfile = async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User not found.');
  }

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400);
      throw new Error('Name must be at least 2 characters.');
    }
    user.name = name.trim();
  }

  if (phone !== undefined) {
    if (!isValidPhone(phone)) {
      res.status(400);
      throw new Error('Please provide a valid phone number.');
    }
    user.phone = phone.trim();
  }

  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: formatUser(user),
  });
};

module.exports = { register, login, getMe, updateProfile };
