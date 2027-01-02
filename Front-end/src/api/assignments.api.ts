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
  createdAt: string;
  _count?: { submissions: number };
  batch: {
    id: string;
    title: string;
    course: {
      id: string;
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
  student?: { id: string; fullName: string; email: string; phone: string | null };
};

export function getAssignments(includeUnpublished = false) {
  return apiClient<ApiResponse<Assignment[]>>("/api/assignments", { query: includeUnpublished ? { all: "true" } : undefined }).then(
    (response) => response.data,
  );
}

export type AssignmentInput = {
  title: string;
  instructions: string;
  totalMarks: number;
  dueAt: string | null;
  attachmentUrl: string | null;
  isPublished: boolean;
};

export function createAssignment(batchId: string, input: AssignmentInput) {
  return apiClient<ApiResponse<Assignment>>(`/api/batches/${encodeURIComponent(batchId)}/assignments`, { method: "POST", body: input }).then((response) => response.data);
}

export function updateAssignment(id: string, input: AssignmentInput) {
  return apiClient<ApiResponse<Assignment>>(`/api/assignments/${encodeURIComponent(id)}`, { method: "PATCH", body: input }).then((response) => response.data);
}

export function deleteAssignment(id: string) {
  return apiClient<ApiResponse<Assignment>>(`/api/assignments/${encodeURIComponent(id)}`, { method: "DELETE" }).then((response) => response.data);
}

export function uploadAssignmentAttachment(file: File) {
  const body = new FormData();
  body.append("attachment", file);
  return apiClient<ApiResponse<{ attachmentUrl: string; fileName: string }>>("/api/assignments/attachment", { method: "POST", body }).then((response) => response.data);
}

export function getAssignmentSubmissions(assignmentId: string) {
  return apiClient<ApiResponse<AssignmentSubmission[]>>(`/api/assignments/${encodeURIComponent(assignmentId)}/submissions`).then((response) => response.data);
}

export function reviewAssignmentSubmission(id: string, input: { marks: number | null; feedback: string | null }) {
  return apiClient<ApiResponse<AssignmentSubmission>>(`/api/submissions/${encodeURIComponent(id)}`, { method: "PATCH", body: input }).then((response) => response.data);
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
