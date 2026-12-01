const express = require('express');

const { authenticateToken } = require('../middleware/auth.middleware');
const { requireRoles } = require('../middleware/authorize.middleware');

const {
  validateBody,
  validateQuery,
  validateParams,
} = require('../middleware/validate.middleware');

const {
  createStudentSchema,
  updateStudentSchema,
  listStudentsQuery,
  studentIdSchema,
} = require('../validators/student.validator');

const {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentStats,
} = require('../controllers/student.controller');

const router = express.Router();

router.use(authenticateToken);

router.get(
  '/',
  requireRoles('institute_owner', 'institute_admin', 'teacher'),
  validateQuery(listStudentsQuery),
  listStudents
);

router.post(
  '/',
  requireRoles('institute_owner', 'institute_admin'),
  validateBody(createStudentSchema),
  createStudent
);

router.get(
  '/stats',
  requireRoles('institute_owner', 'institute_admin', 'teacher'),
  getStudentStats
);
router.get(
  '/:id',
  validateParams(studentIdSchema),
  requireRoles('institute_owner', 'institute_admin', 'teacher'),
  getStudent
);

router.put(
  '/:id',
  validateParams(studentIdSchema),
  requireRoles('institute_owner', 'institute_admin'),
  validateBody(updateStudentSchema),
  updateStudent
);

router.delete(
  '/:id',
  validateParams(studentIdSchema),
  requireRoles('institute_owner', 'institute_admin'),
  deleteStudent
);

module.exports = router;
