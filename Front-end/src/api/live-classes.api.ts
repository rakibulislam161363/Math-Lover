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

export function getBatchSessions(batchId: string) {
  return apiClient<ApiResponse<LiveSession[]>>(
    `/api/batches/${encodeURIComponent(batchId)}/sessions`,
  ).then((response) => response.data);
}

export function getSessionJoinLink(sessionId: string) {
  return apiClient<ApiResponse<{ meetUrl: string }>>(
    `/api/sessions/${encodeURIComponent(sessionId)}/join`,
  ).then((response) => response.data);
}
