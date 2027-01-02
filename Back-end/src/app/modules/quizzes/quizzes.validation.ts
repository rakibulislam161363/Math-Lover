import { z } from "zod";

const uuidSchema = z.uuid();

export const batchIdParamsSchema = z.object({
  batchId: uuidSchema,
});

export const quizIdParamsSchema = z.object({
  id: uuidSchema,
});

export const quizAttemptParamsSchema = z.object({
  quizId: uuidSchema,
});

export const attemptIdParamsSchema = z.object({
  attemptId: uuidSchema,
});

export const quizQuestionSchema = z.object({
  questionText: z.string().trim().min(1),
  questionType: z.enum(["MCQ", "TRUE_FALSE"]).optional(),
  marks: z.number().positive(),
  sortOrder: z.number().int().min(0).optional(),
  options: z
    .array(
      z.object({
        optionText: z.string().trim().min(1),
        isCorrect: z.boolean().optional(),
        sortOrder: z.number().int().min(0).optional(),
      }),
    )
    .optional(),
});

const quizDateSchema = z
  .iso.datetime()
  .transform((value) => new Date(value))
  .nullable()
  .optional();

export const createQuizValidationSchema = z
  .object({
    title: z.string().trim().min(1).max(255),
    description: z.string().trim().nullable().optional(),
    totalMarks: z.number().positive().max(999999.99),
    passingMarks: z.number().min(0).max(999999.99).nullable().optional(),
    durationMinutes: z.number().int().positive().nullable().optional(),
    startAt: quizDateSchema,
    endAt: quizDateSchema,
    isPublished: z.boolean().optional(),
    questions: z.array(quizQuestionSchema).optional(),
  })
  .refine((quiz) => quiz.passingMarks == null || quiz.passingMarks <= quiz.totalMarks, {
    message: "Passing marks cannot exceed total marks.",
    path: ["passingMarks"],
  })
  .refine((quiz) => !quiz.startAt || !quiz.endAt || quiz.endAt > quiz.startAt, {
    message: "Quiz end time must be after its start time.",
    path: ["endAt"],
  });

export const updateQuizValidationSchema = z
  .object({
    title: z.string().trim().min(1).max(255).optional(),
    description: z.string().trim().nullable().optional(),
    totalMarks: z.number().positive().max(999999.99).optional(),
    passingMarks: z.number().min(0).max(999999.99).nullable().optional(),
    questions: z.array(quizQuestionSchema).optional(),
    durationMinutes: z.number().int().positive().nullable().optional(),
    startAt: quizDateSchema,
    endAt: quizDateSchema,
    isPublished: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  })
  .refine((data) => data.passingMarks == null || data.totalMarks === undefined || data.passingMarks <= data.totalMarks, {
    message: "Passing marks cannot exceed total marks.",
    path: ["passingMarks"],
  })
  .refine(
    (quiz) =>
      quiz.startAt === undefined ||
      quiz.endAt === undefined ||
      quiz.startAt === null ||
      quiz.endAt === null ||
      quiz.endAt > quiz.startAt,
    {
      message: "Quiz end time must be after its start time.",
      path: ["endAt"],
    },
  );

export const submitQuizAttemptValidationSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: uuidSchema,
        selectedOptionId: uuidSchema.optional(),
        answerText: z.string().optional(),
      }),
    )
    .optional(),
});
