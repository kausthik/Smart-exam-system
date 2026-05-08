import { z } from 'zod';

export const loginSchema = z.object({
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  name:       z.string().min(2, 'Name must be 2+ characters'),
  email:      z.string().email('Enter a valid email'),
  password:   z.string().min(6, 'Password must be 6+ characters'),
  role:       z.enum(['student', 'teacher', 'admin']).default('student'),
  rollNumber: z.string().optional(),
  department: z.string().optional(),
  semester:   z.coerce.number().int().min(1).max(12).optional(),
  employeeId: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password required'),
  newPassword:     z.string().min(6, 'New password must be 6+ characters'),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

/** Lightweight form validator — returns fieldName → errorMsg map */
export function validateForm(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) return { valid: true, errors: {} };
  const errors = {};
  result.error.errors.forEach((e) => { errors[e.path[0]] = e.message; });
  return { valid: false, errors };
}
