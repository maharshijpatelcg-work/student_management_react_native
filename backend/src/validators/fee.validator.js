const { z } = require('zod');

const validDate = (value) => {
  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

const dateField = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(validDate, 'A valid calendar date is required.');

const feeIdSchema = z.object({
  id: z.string().uuid(),
}).strict();

const createFeeSchema = z.object({
  studentId: z.string().uuid(),
  title: z.string().trim().min(2).max(150),
  amount: z.number().finite().positive().max(100000000),
  dueDate: dateField,
}).strict();

const paymentSchema = z.object({
  amount: z.number().finite().positive().max(100000000),
  paymentDate: dateField.optional(),
  method: z.enum([
    'cash',
    'upi',
    'bank_transfer',
    'card',
    'other',
  ]),
  reference: z.string().trim().max(100).optional(),
}).strict();

module.exports = {
  feeIdSchema,
  createFeeSchema,
  paymentSchema,
};