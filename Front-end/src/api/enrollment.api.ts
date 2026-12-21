import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  data: T;
};

export type Enrollment = {
  id: string;
  batchId: string;
  status: string;
};

export function getMyEnrollments() {
  return apiClient<ApiResponse<Enrollment[]>>("/api/enrollments/me").then(
    (response) => response.data,
  );
}

export function createEnrollment(batchId: string) {
  return apiClient<ApiResponse<Enrollment>>("/api/enrollments", {
    method: "POST",
    body: { batchId },
  }).then((response) => response.data);
}
