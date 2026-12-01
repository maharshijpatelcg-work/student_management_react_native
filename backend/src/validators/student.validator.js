const { z } = require('zod');

const emailField = z.union([
  z.string().trim().toLowerCase().email().max(254),
  z.literal(''),
]).optional();

const phoneField = z.string().trim().max(25).optional();

const admissionNumberField = z.string().trim().max(50).optional();

const studentFields = {
  admissionNumber: admissionNumberField,
  fullName: z.string().trim().min(2).max(120),
  email: emailField,
  phone: phoneField,
  course: z.string().trim().min(2).max(120),
  status: z.enum(['active', 'inactive']),
  admissionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
};

const createStudentSchema = z.object({
  ...studentFields,
  status: studentFields.status.default('active'),
}).strict();

const updateStudentSchema = z.object({
  admissionNumber: admissionNumberField,
  fullName: studentFields.fullName.optional(),
  email: emailField,
  phone: phoneField,
  course: studentFields.course.optional(),
  status: studentFields.status.optional(),
  admissionDate: studentFields.admissionDate.optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  'At least one field must be provided.'
);

const listStudentsQuery = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(['active', 'inactive']).optional(),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
}).strict();

const studentIdSchema = z.object({
  id: z.string().uuid(),
}).strict();

module.exports = {
  createStudentSchema,
  updateStudentSchema,
  listStudentsQuery,
  studentIdSchema,
};