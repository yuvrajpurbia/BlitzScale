const Joi = require('joi');
const { errorResponse } = require('../utils/response');
const { HTTP_STATUS } = require('../config/constants');

/**
 * Validation middleware factory
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => detail.message);
      return errorResponse(
        res,
        HTTP_STATUS.BAD_REQUEST,
        'Validation error',
        errors
      );
    }

    // Replace req.body with validated and sanitized value
    req.body = value;
    next();
  };
};

// Validation schemas
const schemas = {
  // Auth validations
  register: Joi.object({
    name: Joi.string().min(2).max(50).required().messages({
      'string.min': 'Name must be at least 2 characters',
      'string.max': 'Name cannot exceed 50 characters',
      'any.required': 'Name is required',
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email',
      'any.required': 'Email is required',
    }),
    password: Joi.string().min(8).required().messages({
      'string.min': 'Password must be at least 8 characters',
      'any.required': 'Password is required',
    }),
    role: Joi.string().valid('customer', 'admin').optional(),
  }),

  login: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email',
      'any.required': 'Email is required',
    }),
    password: Joi.string().required().messages({
      'any.required': 'Password is required',
    }),
  }),

  // Product validations
  createProduct: Joi.object({
    name: Joi.string().min(3).max(100).required().messages({
      'string.min': 'Product name must be at least 3 characters',
      'string.max': 'Product name cannot exceed 100 characters',
      'any.required': 'Product name is required',
    }),
    description: Joi.string().max(1000).optional(),
    price: Joi.number().min(0).required().messages({
      'number.min': 'Price cannot be negative',
      'any.required': 'Price is required',
    }),
    totalStock: Joi.number().min(0).required().messages({
      'number.min': 'Total stock cannot be negative',
      'any.required': 'Total stock is required',
    }),
    availableStock: Joi.number().min(0).required().messages({
      'number.min': 'Available stock cannot be negative',
      'any.required': 'Available stock is required',
    }),
  }),

  updateFlashSale: Joi.object({
    flashSaleActive: Joi.boolean().required(),
    flashSaleStart: Joi.date().iso().optional(),
    flashSaleEnd: Joi.date().iso().greater(Joi.ref('flashSaleStart')).optional(),
  }).messages({
    'date.greater': 'Flash sale end must be after start date',
  }),

  // Order validations
  createOrder: Joi.object({
    productId: Joi.string().required().messages({
      'any.required': 'Product ID is required',
    }),
  }),
};

module.exports = {
  validate,
  schemas,
};
