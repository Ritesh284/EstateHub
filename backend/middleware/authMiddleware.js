const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Extract Bearer token from Authorization header
const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
};

// Require a valid JWT and attach req.user
const protect = async (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    res.status(401);
    throw new Error('Not authorized. Please sign in to continue.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    res.status(401);
    throw new Error('Session expired or invalid token. Please sign in again.');
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    res.status(401);
    throw new Error('Account associated with this token no longer exists.');
  }

  req.user = user;
  next();
};

// Attach req.user if a valid token is present, otherwise proceed as guest
const optionalAuth = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (user) req.user = user;
  } catch {
    // Ignore invalid optional tokens so public endpoints still work.
  }

  next();
};

// Restrict route access to specified roles
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized. Please sign in first.');
  }

  if (!roles.includes(req.user.role)) {
    res.status(403);
    throw new Error(`Access denied. Required role: ${roles.join(' or ')}.`);
  }

  next();
};

module.exports = { protect, optionalAuth, authorize };
