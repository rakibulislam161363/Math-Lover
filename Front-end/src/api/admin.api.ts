import apiClient from "@/lib/apiClient";

type ApiResponse<T> = { data: T };

export type AdminCourse = {
  id: string;
  title: string;
  classLevel: string;
  isPublished: boolean;
};

export type AdminBatch = {
  id: string;
  title: string;
  status: string;
  course: { title: string; classLevel: string };
};

export type AdminEnrollment = {
  id: string;
  status: string;
  enrolledAt: string;
  student: { id: string; fullName: string; email: string; phone: string | null };
  batch: { id: string; title: string; course: { title: string; classLevel: string } };
};

export function getAdminCourses() {
  return apiClient<ApiResponse<AdminCourse[]>>("/api/courses", { query: { all: "true" } }).then((response) => response.data);
}

export function getAdminBatches() {
  return apiClient<ApiResponse<AdminBatch[]>>("/api/batches").then((response) => response.data);
}

export function getAdminEnrollments() {
  return apiClient<ApiResponse<AdminEnrollment[]>>("/api/enrollments").then((response) => response.data);
}
