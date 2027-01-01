import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  data: T;
};

export type LiveSession = {
  id: string;
  batchId: string;
  title: string;
  topic: string | null;
  startsAt: string;
  endsAt: string;
  meetUrl: string | null;
  joinAvailable: boolean;
  status: string;
};

export type LiveSessionInput = {
  title: string;
  topic?: string | null;
  startsAt: string;
  endsAt: string;
  meetUrl?: string | null;
  status?: "SCHEDULED" | "LIVE" | "COMPLETED" | "CANCELLED";
};

export type StudentLiveSession = LiveSession & {
  batch: {
    id: string;
    title: string;
    course: {
      id: string;
      title: string;
      slug: string;
      classLevel: string;
      thumbnailUrl: string | null;
    };
  };
};

export function getBatchSessions(batchId: string) {
  return apiClient<ApiResponse<LiveSession[]>>(
    `/api/batches/${encodeURIComponent(batchId)}/sessions`,
  ).then((response) => response.data);
}

export function createBatchSession(batchId: string, input: LiveSessionInput) {
  return apiClient<ApiResponse<LiveSession>>(
    `/api/batches/${encodeURIComponent(batchId)}/sessions`,
    { method: "POST", body: input },
  ).then((response) => response.data);
}

export function updateLiveSession(sessionId: string, input: Partial<LiveSessionInput>) {
  return apiClient<ApiResponse<LiveSession>>(
    `/api/sessions/${encodeURIComponent(sessionId)}`,
    { method: "PATCH", body: input },
  ).then((response) => response.data);
}

export function getSessionJoinLink(sessionId: string) {
  return apiClient<ApiResponse<{ meetUrl: string }>>(
    `/api/sessions/${encodeURIComponent(sessionId)}/join`,
  ).then((response) => response.data);
}

export function getStudentLiveClasses() {
  return apiClient<ApiResponse<StudentLiveSession[]>>(
    "/api/student/live-classes",
  ).then((response) => response.data);
}
