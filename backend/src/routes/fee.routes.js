const express = require('express');

const { authenticateToken } = require('../middleware/auth.middleware');
const { requireRoles } = require('../middleware/authorize.middleware');

const {
  validateBody,
  validateParams,
} = require('../middleware/validate.middleware');

const {
  feeIdSchema,
  createFeeSchema,
  paymentSchema,
} = require('../validators/fee.validator');

const {
  listFees,
  createFee,
  recordPayment,
} = require('../controllers/fee.controller');

const router = express.Router();

router.use(authenticateToken);

router.get(
  '/',
  requireRoles('institute_owner', 'institute_admin'),
  listFees
);

router.post(
  '/',
  requireRoles('institute_owner', 'institute_admin'),
  validateBody(createFeeSchema),
  createFee
);

router.post(
  '/:id/payments',
  validateParams(feeIdSchema),
  requireRoles('institute_owner', 'institute_admin'),
  validateBody(paymentSchema),
  recordPayment
);

module.exports = router;