const express = require('express');

const { authenticateToken } = require('../middleware/auth.middleware');
const { requireRoles } = require('../middleware/authorize.middleware');

const {
  validateBody,
  validateQuery,
} = require('../middleware/validate.middleware');

const {
  attendanceQuerySchema,
  markAttendanceSchema,
} = require('../validators/attendance.validator');

const {
  getAttendanceForDate,
  markAttendance,
} = require('../controllers/attendance.controller');

const router = express.Router();

router.use(authenticateToken);

router.get(
  '/',
  requireRoles('institute_owner', 'institute_admin', 'teacher'),
  validateQuery(attendanceQuerySchema),
  getAttendanceForDate
);

router.post(
  '/',
  requireRoles('institute_owner', 'institute_admin', 'teacher'),
  validateBody(markAttendanceSchema),
  markAttendance
);

module.exports = router;
