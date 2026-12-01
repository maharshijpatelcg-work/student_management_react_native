const { z } = require('zod');

const teacherIdSchema = z.object({
  id: z.string().uuid(),
}).strict();

const createTeacherSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8).max(72),
}).strict();

const updateTeacherStatusSchema = z.object({
  status: z.enum(['active', 'inactive']),
}).strict();

module.exports = {
  teacherIdSchema,
  createTeacherSchema,
  updateTeacherStatusSchema,
};