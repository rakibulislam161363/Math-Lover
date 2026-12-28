import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  data: T;
};

export type Assignment = {
  id: string;
  batchId: string;
  title: string;
  instructions: string;
  totalMarks: string | number;
  dueAt: string | null;
  attachmentUrl: string | null;
  isPublished: boolean;
  batch: {
    id: string;
    title: string;
    course: {
      title: string;
      classLevel: string;
    };
  };
};

export type AssignmentSubmission = {
  id: string;
  assignmentId: string;
  answerText: string | null;
  fileUrl: string | null;
  marks: string | number | null;
  feedback: string | null;
  status: string;
  submittedAt: string;
  reviewedAt: string | null;
  assignment: {
    id: string;
    title: string;
    totalMarks: string | number;
    dueAt: string | null;
  };
};

export function getAssignments() {
  return apiClient<ApiResponse<Assignment[]>>("/api/assignments").then(
    (response) => response.data,
  );
}

export function getMyAssignmentSubmissions() {
  return apiClient<ApiResponse<AssignmentSubmission[]>>(
    "/api/submissions/me",
  ).then((response) => response.data);
}

export function submitAssignment(
  assignmentId: string,
  payload: { answerText?: string | null; fileUrl?: string | null },
) {
  return apiClient<ApiResponse<AssignmentSubmission>>(
    `/api/assignments/${encodeURIComponent(assignmentId)}/submissions`,
    { method: "POST", body: payload },
  ).then((response) => response.data);
}
