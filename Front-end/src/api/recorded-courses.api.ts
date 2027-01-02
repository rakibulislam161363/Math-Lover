import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  data: T;
};

export type RecordedLesson = {
  id: string;
  chapterId: string;
  title: string;
  description: string | null;
  videoProvider: "YOUTUBE";
  videoId: string | null;
  videoUrl: string | null;
  durationSeconds: number | null;
  sortOrder: number;
  isPublished: boolean;
  createdAt?: string;
};

export type RecordedChapter = {
  id: string;
  batchId: string;
  title: string;
  description: string | null;
  sortOrder: number;
  isPublished: boolean;
  lessons: RecordedLesson[];
};

export type LessonProgress = {
  watchedSeconds: number;
  completionPercentage: string | number;
  isCompleted: boolean;
};

export function getRecordedChapters(batchId: string) {
  return apiClient<ApiResponse<RecordedChapter[]>>(
    `/api/batches/${encodeURIComponent(batchId)}/chapters`,
  ).then((response) => response.data);
}

export type RecordedChapterInput = {
  title: string;
  description?: string | null;
  sortOrder?: number;
  isPublished?: boolean;
};

export type RecordedLessonInput = {
  title: string;
  description?: string | null;
  videoProvider?: "YOUTUBE";
  // The backend validates this value and stores only the extracted YouTube ID.
  videoId: string;
  durationSeconds?: number | null;
  sortOrder?: number;
  isPublished?: boolean;
};

export function createRecordedChapter(batchId: string, input: RecordedChapterInput) {
  return apiClient<ApiResponse<RecordedChapter>>(
    `/api/batches/${encodeURIComponent(batchId)}/chapters`,
    { method: "POST", body: input },
  ).then((response) => response.data);
}

export function createRecordedLesson(chapterId: string, input: RecordedLessonInput) {
  return apiClient<ApiResponse<RecordedLesson>>(
    `/api/chapters/${encodeURIComponent(chapterId)}/lessons`,
    { method: "POST", body: input },
  ).then((response) => response.data);
}

export function updateRecordedLesson(id: string, input: Partial<RecordedLessonInput>) {
  return apiClient<ApiResponse<RecordedLesson>>(
    `/api/lessons/${encodeURIComponent(id)}`,
    { method: "PATCH", body: input },
  ).then((response) => response.data);
}

export function deleteRecordedLesson(id: string) {
  return apiClient<ApiResponse<RecordedLesson>>(
    `/api/lessons/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  ).then((response) => response.data);
}

export function getLessonProgress(lessonId: string) {
  return apiClient<ApiResponse<LessonProgress>>(
    `/api/lessons/${encodeURIComponent(lessonId)}/progress`,
  ).then((response) => response.data);
}

export function updateLessonProgress(
  lessonId: string,
  progress: Omit<LessonProgress, "lastWatchedAt">,
) {
  return apiClient<ApiResponse<LessonProgress>>(
    `/api/lessons/${encodeURIComponent(lessonId)}/progress`,
    {
      method: "PUT",
      body: progress,
    },
  ).then((response) => response.data);
}
