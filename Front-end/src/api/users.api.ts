import apiClient from "@/lib/apiClient";

type ApiResponse<T> = { data: T };

export type StudentProfile = {
  id: string;
  userId: string;
  classLevel: string | null;
  schoolName: string | null;
  guardianName: string | null;
  guardianPhone: string | null;
};

export type StudentProfileInput = {
  classLevel: string | null;
  schoolName: string | null;
  guardianName: string | null;
  guardianPhone: string | null;
};

export function getMyStudentProfile() {
  return apiClient<ApiResponse<StudentProfile | null>>("/api/profile/me").then((response) => response.data);
}

export function saveMyStudentProfile(input: StudentProfileInput) {
  return apiClient<ApiResponse<StudentProfile>>("/api/profile/me", { method: "PUT", body: input }).then((response) => response.data);
}
