const express = require('express');
const { rateLimit } = require('express-rate-limit');

const {
  registerSchema,
  loginSchema,
} = require('../validators/auth.validator');

const {
  register,
  login,
} = require('../controllers/auth.controller');

const {
  authenticateToken,
} = require('../middleware/auth.middleware');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Try again later.',
  },
});

function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }

    req.body = result.data;
    return next();
  };
}

router.post('/register', authLimiter, validateBody(registerSchema), register);

router.post('/login', authLimiter, validateBody(loginSchema), login);

router.get('/me', authenticateToken, (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  return res.status(200).json({
    success: true,
    message: 'Authenticated user retrieved successfully.',
    data: {
      user: req.user,
    },
  });
});

module.exports = router;