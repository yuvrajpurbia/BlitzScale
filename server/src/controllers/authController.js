const authService = require('../services/authService');
const { successResponse, errorResponse } = require('../utils/response');
const { HTTP_STATUS, MESSAGES } = require('../config/constants');

/**
 * Register a new user
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const result = await authService.register(name, email, password, role);

    return successResponse(
      res,
      HTTP_STATUS.CREATED,
      MESSAGES.AUTH.REGISTER_SUCCESS,
      result
    );
  } catch (error) {
    if (error.message === 'Email already registered') {
      return errorResponse(
        res,
        HTTP_STATUS.CONFLICT,
        MESSAGES.AUTH.EMAIL_EXISTS
      );
    }
    next(error);
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const result = await authService.login(email, password);

    return successResponse(
      res,
      HTTP_STATUS.OK,
      MESSAGES.AUTH.LOGIN_SUCCESS,
      result
    );
  } catch (error) {
    if (error.message === 'Invalid email or password') {
      return errorResponse(
        res,
        HTTP_STATUS.UNAUTHORIZED,
        MESSAGES.AUTH.INVALID_CREDENTIALS
      );
    }
    next(error);
  }
};

module.exports = {
  register,
  login,
};
