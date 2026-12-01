const { z } = require('zod');

const attendanceDateField = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }, 'A valid calendar date is required.');

const attendanceQuerySchema = z.object({
  date: attendanceDateField,
}).strict();

const attendanceRecordSchema = z.object({
  studentId: z.string().uuid(),
  status: z.enum(['present', 'absent', 'late', 'leave']),
  remarks: z.string().trim().max(500).optional(),
}).strict();

const markAttendanceSchema = z.object({
  date: attendanceDateField,
  records: z.array(attendanceRecordSchema).min(1).max(100),
}).strict().superRefine((data, context) => {
  const studentIds = data.records.map((record) => record.studentId);
  const uniqueIds = new Set(studentIds);

  if (uniqueIds.size !== studentIds.length) {
    context.addIssue({
      code: 'custom',
      path: ['records'],
      message: 'Duplicate student records are not allowed.',
    });
  }
});

module.exports = {
  attendanceQuerySchema,
  markAttendanceSchema,
};
