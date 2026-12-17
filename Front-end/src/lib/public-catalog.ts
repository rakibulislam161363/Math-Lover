import apiClient from "./apiClient";

type ApiResponse<T> = {
  data: T;
};

export type PublicBatch = {
  id: string;
  title: string;
  monthlyFee: string | number;
  capacity: number | null;
  startDate: string | null;
  endDate: string | null;
  enrollmentOpen: boolean;
  schedules?: {
    id: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    timezone: string;
  }[];
  _count?: {
    enrollments: number;
  };
  course?: PublicCourse;
};

export type PublicCourse = {
  id: string;
  title: string;
  slug: string;
  classLevel: string;
  description: string | null;
  thumbnailUrl: string | null;
  batches?: PublicBatch[];
};

export async function getPublicCourses(
  classLevel?: string,
  signal?: AbortSignal,
) {
  const response = await apiClient<ApiResponse<PublicCourse[]>>(
    "/api/public/courses",
    { query: classLevel ? { classLevel } : undefined, signal },
  );
  return response.data;
}

export async function getPublicCourse(slug: string, signal?: AbortSignal) {
  const response = await apiClient<ApiResponse<PublicCourse>>(
    `/api/public/courses/${encodeURIComponent(slug)}`,
    { signal },
  );
  return response.data;
}

export async function getPublicBatches(
  courseId?: string,
  signal?: AbortSignal,
) {
  const response = await apiClient<ApiResponse<PublicBatch[]>>(
    "/api/public/batches",
    { query: courseId ? { courseId } : undefined, signal },
  );
  return response.data;
}

export async function getPublicBatch(id: string, signal?: AbortSignal) {
  const response = await apiClient<ApiResponse<PublicBatch>>(
    `/api/public/batches/${encodeURIComponent(id)}`,
    { signal },
  );
  return response.data;
}
