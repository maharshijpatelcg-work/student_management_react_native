const express = require('express');

const { authenticateToken } = require('../middleware/auth.middleware');
const { requireRoles } = require('../middleware/authorize.middleware');
const { validateQuery } = require('../middleware/validate.middleware');

const {
  reportQuerySchema,
} = require('../validators/report.validator');

const {
  getOverviewReport,
} = require('../controllers/report.controller');

const router = express.Router();

router.use(authenticateToken);

router.get(
  '/overview',
  requireRoles('institute_owner', 'institute_admin'),
  validateQuery(reportQuerySchema),
  getOverviewReport
);

module.exports = router;