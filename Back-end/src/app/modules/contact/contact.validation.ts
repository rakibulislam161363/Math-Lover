import { z } from "zod";

export const contactMessageValidationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .refine((value) => !/[\r\n]/.test(value), "Name must be on one line."),
  email: z.string().trim().email().max(254),
  subject: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .refine((value) => !/[\r\n]/.test(value), "Subject must be on one line."),
  message: z.string().trim().min(10).max(5000),
});
