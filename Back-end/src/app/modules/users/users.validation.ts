import { z } from "zod";

export const userIdParamsSchema = z.object({ id: z.uuid() });

export const studentProfileValidationSchema = z.object({
  classLevel: z
    .enum(["CLASS_6", "CLASS_7", "CLASS_8", "CLASS_9", "CLASS_10"])
    .nullable()
    .optional(),
  schoolName: z.string().trim().min(1).max(255).nullable().optional(),
  guardianName: z.string().trim().min(1).max(100).nullable().optional(),
  guardianPhone: z.string().trim().min(1).max(32).nullable().optional(),
});
