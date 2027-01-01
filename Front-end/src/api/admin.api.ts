import apiClient from "@/lib/apiClient";

type ApiResponse<T> = { data: T };

export type AdminCourse = {
  id: string;
  title: string;
  slug: string;
  classLevel: string;
  description: string | null;
  thumbnailUrl: string | null;
  isPublished: boolean;
  createdAt: string;
};

export type AdminBatch = {
  id: string;
  title: string;
  status: string;
  monthlyFee: number;
  capacity: number | null;
  startDate: string | null;
  endDate: string | null;
  enrollmentOpen: boolean;
  course: { id: string; title: string; classLevel: string };
};

export type AdminBatchInput = {
  courseId: string;
  title: string;
  monthlyFee: number;
  capacity: number | null;
  startDate: string | null;
  endDate: string | null;
  enrollmentOpen: boolean;
  status: "DRAFT" | "ACTIVE" | "INACTIVE" | "COMPLETED";
};

export type AdminEnrollment = {
  id: string;
  status: string;
  enrolledAt: string;
  student: { id: string; fullName: string; email: string; phone: string | null; isActive: boolean };
  batch: { id: string; title: string; course: { id: string; title: string; classLevel: string } };
};

export type AdminCourseInput = Pick<AdminCourse, "title" | "slug" | "classLevel"> & {
  description?: string | null;
  thumbnailUrl?: string | null;
  isPublished: boolean;
};

export function getAdminCourses() {
  return apiClient<ApiResponse<AdminCourse[]>>("/api/courses", { query: { all: "true" } }).then((response) => response.data);
}

export function createAdminCourse(input: AdminCourseInput) {
  return apiClient<ApiResponse<AdminCourse>>("/api/courses", { method: "POST", body: input }).then((response) => response.data);
}

export function updateAdminCourse(input: AdminCourseInput & { id: string }) {
  const { id, ...body } = input;
  return apiClient<ApiResponse<AdminCourse>>(`/api/courses/${encodeURIComponent(id)}`, { method: "PATCH", body }).then((response) => response.data);
}

export function deleteAdminCourse(id: string) {
  return apiClient<ApiResponse<AdminCourse>>(`/api/courses/${encodeURIComponent(id)}`, { method: "DELETE" }).then((response) => response.data);
}

export function getAdminBatches() {
  return apiClient<ApiResponse<AdminBatch[]>>("/api/batches").then((response) => response.data);
}

export function createAdminBatch(input: AdminBatchInput) {
  return apiClient<ApiResponse<AdminBatch>>("/api/batches", { method: "POST", body: input }).then((response) => response.data);
}

export function updateAdminBatch(id: string, input: AdminBatchInput) {
  return apiClient<ApiResponse<AdminBatch>>(`/api/batches/${encodeURIComponent(id)}`, { method: "PATCH", body: input }).then((response) => response.data);
}

export function deleteAdminBatch(id: string) {
  return apiClient<ApiResponse<AdminBatch>>(`/api/batches/${encodeURIComponent(id)}`, { method: "DELETE" }).then((response) => response.data);
}

export function getAdminEnrollments() {
  return apiClient<ApiResponse<AdminEnrollment[]>>("/api/enrollments").then((response) => response.data);
}

export function updateAdminEnrollment(input: {
  enrollmentId: string;
  status: "ACTIVE" | "SUSPENDED" | "CANCELLED";
  reason: string;
}): Promise<{ id: string; status: string }> {
  return apiClient<ApiResponse<{ id: string; status: string }>>(
    `/api/enrollments/${encodeURIComponent(input.enrollmentId)}`,
    { method: "PATCH", body: { status: input.status, reason: input.reason } },
  ).then((response) => response.data);
}

export function deleteAdminStudent(studentId: string) {
  return apiClient<ApiResponse<{ id: string; isActive: boolean }>>(
    `/api/users/${encodeURIComponent(studentId)}`,
    { method: "DELETE" },
  ).then((response) => response.data);
}
