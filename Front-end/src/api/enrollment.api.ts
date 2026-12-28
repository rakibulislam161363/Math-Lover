import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  data: T;
};

export type Enrollment = {
  id: string;
  batchId: string;
  status: string;
  liveAccessEnabled: boolean;
  materialAccessEnabled: boolean;
  recordedAccessUntil: string | null;
  enrolledAt: string;
  startedAt: string | null;
  batch: {
    id: string;
    title: string;
    monthlyFee: string | number;
    status: string;
    startDate: string | null;
    endDate: string | null;
    course: {
      id: string;
      title: string;
      slug: string;
      classLevel: string;
      thumbnailUrl: string | null;
    };
  };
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
