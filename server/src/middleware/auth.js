const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { errorResponse } = require('../utils/response');
const { HTTP_STATUS, MESSAGES, USER_ROLES } = require('../config/constants');
const logger = require('../utils/logger');

/**
 * Verify JWT token and attach user to request
 */
const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        MESSAGES.AUTH.UNAUTHORIZED
      );
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return errorResponse(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        MESSAGES.AUTH.UNAUTHORIZED
      );
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database
    const user = await User.findById(decoded.userId);

    if (!user) {
      return errorResponse(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        MESSAGES.AUTH.UNAUTHORIZED
      );
    }

    // Attach user to request
    req.user = {
      userId: user._id,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    logger.error(`Authentication error: ${error.message}`);

    if (error.name === 'JsonWebTokenError') {
      return errorResponse(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        'Invalid token'
      );
    }

    if (error.name === 'TokenExpiredError') {
      return errorResponse(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        'Token expired'
      );
    }

    return errorResponse(
      res,
      HTTP_STATUS.UNAUTHORIZED,
      MESSAGES.AUTH.UNAUTHORIZED
    );
  }
};

/**
 * Check if user has admin role
 */
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === USER_ROLES.ADMIN) {
    return next();
  }

  return errorResponse(
    res,
    HTTP_STATUS.FORBIDDEN,
    MESSAGES.AUTH.FORBIDDEN
  );
};

module.exports = {
  authenticate,
  isAdmin,
};
