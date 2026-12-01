const express = require('express');

const { authenticateToken } = require('../middleware/auth.middleware');
const { requireRoles } = require('../middleware/authorize.middleware');

const {
  validateBody,
  validateParams,
} = require('../middleware/validate.middleware');

const {
  teacherIdSchema,
  createTeacherSchema,
  updateTeacherStatusSchema,
} = require('../validators/teacher.validator');

const {
  listTeachers,
  createTeacher,
  updateTeacherStatus,
} = require('../controllers/teacher.controller');

const router = express.Router();

router.use(authenticateToken);

router.get(
  '/',
  requireRoles('institute_owner', 'institute_admin'),
  listTeachers
);

router.post(
  '/',
  requireRoles('institute_owner', 'institute_admin'),
  validateBody(createTeacherSchema),
  createTeacher
);

router.patch(
  '/:id/status',
  validateParams(teacherIdSchema),
  requireRoles('institute_owner', 'institute_admin'),
  validateBody(updateTeacherStatusSchema),
  updateTeacherStatus
);

module.exports = router;