const jwt = require('jsonwebtoken');

/**
 * Generate JWT Token
 * @param {string} id - Admin user ID
 * @returns {string} - JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

/**
 * Send token response with cookie (optional)
 * @param {Object} admin - Admin user object
 * @param {number} statusCode - HTTP status code
 * @param {Object} res - Express response object
 */
const sendTokenResponse = (admin, statusCode, res) => {
  // Create token
  const token = generateToken(admin._id);

  // Create response object
  const response = {
    success: true,
    token,
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  };

  res.status(statusCode).json(response);
};

module.exports = { generateToken, sendTokenResponse };

