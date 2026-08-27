import { z } from 'zod';

export const RegisterRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  username: z.string().min(3, 'Username must be at least 3 characters').max(30),
});
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type RegisterPayload = RegisterRequest;

export const LoginRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type LoginPayload = LoginRequest;

export const AuthUserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  username: z.string(),
  avatarUrl: z.string().nullable().optional(),
});
export type AuthUser = z.infer<typeof AuthUserSchema>;

export const AuthResponseSchema = z.object({
  user: AuthUserSchema,
  token: z.string(),
});
export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export const UserProfileResponseSchema = z.object({
  id: z.string().uuid(),
  username: z.string(),
  email: z.string().email(),
  avatarUrl: z.string().nullable().optional(),
  wallet: z.object({
    coins: z.number().int().min(0),
    gems: z.number().int().min(0),
  }),
  createdAt: z.string(),
});
export type UserProfileResponse = z.infer<typeof UserProfileResponseSchema>;
