const { z } = require('zod');

const passwordSchema = z
  .string()
  .min(12, 'Password must contain at least 12 characters.')
  .max(72, 'Password is too long.')
  .refine(
    (value) => Buffer.byteLength(value, 'utf8') <= 72,
    'Password must not exceed 72 UTF-8 bytes.'
  );

const registerSchema = z.object({
  instituteName: z.string().trim().min(2).max(180),

  instituteSlug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(100)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),

  ownerName: z.string().trim().min(2).max(120),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .max(254),

  password: passwordSchema,
});

const loginSchema = z.object({
  instituteSlug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(100),

  email: z.string().trim().toLowerCase().email().max(254),

  password: z.string().min(1).max(72).refine(
    (value) => Buffer.byteLength(value, 'utf8') <= 72,
    'Invalid password.'
  ),
});

module.exports = {
  registerSchema,
  loginSchema,
};