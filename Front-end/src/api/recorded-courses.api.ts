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
