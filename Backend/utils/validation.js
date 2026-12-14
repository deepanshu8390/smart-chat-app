import { z } from "zod";

const email = z.string().trim().toLowerCase().email("Invalid email");
export const password = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .max(100, "Password is too long");
export const fullname = z.string().trim().min(2, "Name must be at least 2 characters").max(50, "Name is too long");

export const signupSchema = z.object({ fullname, email, password });
export const loginSchema = z.object({ email, password: z.string().min(1, "Password is required") });

export const adminCreateUserSchema = z.object({ fullname, email, password });
export const adminUpdateUserSchema = z
  .object({ fullname: fullname.optional(), blocked: z.boolean().optional() })
  .refine((d) => d.fullname !== undefined || d.blocked !== undefined, { message: "Nothing to update" });
export const adminPasswordSchema = z.object({ password });

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors.map((e) => e.message).join(", ") });
    }
    req.body = result.data;
    next();
  };
}
