import { z } from "zod";

export const requestOtpSchema = z
  .object({
    email: z.string().email("Invalid email"),
    type: z.enum(["signup", "login"]),
    fullname: z.string().min(2).optional(),
  })
  .refine((data) => data.type !== "signup" || (data.fullname && data.fullname.length >= 2), {
    message: "Full name is required for signup",
    path: ["fullname"],
  });

export const verifyOtpSchema = z
  .object({
    email: z.string().email("Invalid email"),
    otp: z.string().length(6, "OTP must be 6 digits"),
    type: z.enum(["signup", "login"]),
    fullname: z.string().min(2).optional(),
  })
  .refine((data) => data.type !== "signup" || (data.fullname && data.fullname.length >= 2), {
    message: "Full name is required for signup",
    path: ["fullname"],
  });

export const signupBodySchema = z.object({
  fullname: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
});

export const loginBodySchema = z.object({
  email: z.string().email("Invalid email"),
});

export function validateBody(schema) {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof z.ZodError) {
        const msg = err.errors.map((e) => e.message).join(", ");
        return res.status(400).json({ error: msg });
      }
      next(err);
    }
  };
}
