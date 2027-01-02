import { z } from "zod";

const uuidSchema = z.uuid();

function extractYouTubeVideoId(value: string) {
  const input = value.trim();
  if (/^[\w-]{11}$/.test(input)) return input;
  const iframeSource = input.match(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
  const candidate = iframeSource ?? input;
  try {
    const url = new URL(candidate);
    const host = url.hostname.toLowerCase();
    if (!["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com", "youtu.be", "www.youtu.be"].includes(host)) return null;
    const id = host.includes("youtu.be")
      ? url.pathname.split("/").filter(Boolean)[0]
      : url.pathname === "/watch"
        ? url.searchParams.get("v")
        : url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

const youtubeVideoIdSchema = z.string().trim().min(1).transform((value, context) => {
  const videoId = extractYouTubeVideoId(value);
  if (!videoId) {
    context.addIssue({ code: "custom", message: "Enter a valid YouTube video ID, URL, or embed code." });
    return z.NEVER;
  }
  return videoId;
});

export const batchIdParamsSchema = z.object({
  batchId: uuidSchema,
});

export const chapterIdParamsSchema = z.object({
  chapterId: uuidSchema,
});

export const lessonIdParamsSchema = z.object({
  lessonId: uuidSchema,
});

export const idParamsSchema = z.object({
  id: uuidSchema,
});

export const createChapterValidationSchema = z.object({
  title: z.string().trim().min(1).max(255),
  description: z.string().trim().nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isPublished: z.boolean().optional(),
});

export const updateChapterValidationSchema = z
  .object({
    title: z.string().trim().min(1).max(255).optional(),
    description: z.string().trim().nullable().optional(),
    sortOrder: z.number().int().min(0).optional(),
    isPublished: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export const createLessonValidationSchema = z.object({
  title: z.string().trim().min(1).max(255),
  description: z.string().trim().nullable().optional(),
  videoProvider: z.enum(["YOUTUBE"]).optional(),
  videoId: youtubeVideoIdSchema.nullable().optional(),
  videoUrl: z.string().url().nullable().optional(),
  durationSeconds: z.number().int().positive().nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isPublished: z.boolean().optional(),
});

export const updateLessonValidationSchema = z
  .object({
    title: z.string().trim().min(1).max(255).optional(),
    description: z.string().trim().nullable().optional(),
    videoProvider: z.enum(["YOUTUBE"]).optional(),
    videoId: youtubeVideoIdSchema.nullable().optional(),
    videoUrl: z.string().url().nullable().optional(),
    durationSeconds: z.number().int().positive().nullable().optional(),
    sortOrder: z.number().int().min(0).optional(),
    isPublished: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export const lessonProgressValidationSchema = z.object({
  watchedSeconds: z.number().int().min(0),
  completionPercentage: z.number().min(0).max(100),
  isCompleted: z.boolean(),
});

