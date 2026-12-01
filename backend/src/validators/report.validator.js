const { z } = require('zod');

const dateField = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }, 'A valid calendar date is required.');

const reportQuerySchema = z.object({
  from: dateField,
  to: dateField,
}).strict().refine(
  ({ from, to }) => from <= to,
  {
    path: ['to'],
    message: 'End date must be on or after start date.',
  }
).refine(
  ({ from, to }) => {
    const start = Date.parse(`${from}T00:00:00.000Z`);
    const end = Date.parse(`${to}T00:00:00.000Z`);

    return end - start <= 365 * 24 * 60 * 60 * 1000;
  },
  {
    path: ['to'],
    message: 'Date range cannot exceed 366 days.',
  }
);

module.exports = { reportQuerySchema };