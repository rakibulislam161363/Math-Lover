import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  data: T;
};

export type StudentNotification = {
  id: string;
  title: string;
  message: string;
  type: string;
  relatedEntityId: string | null;
  readAt: string | null;
  createdAt: string;
};

export function getMyNotifications() {
  return apiClient<ApiResponse<StudentNotification[]>>(
    "/api/notifications/me",
  ).then((response) => response.data);
}

export function markNotificationRead(id: string) {
  return apiClient<ApiResponse<unknown>>(
    `/api/notifications/${encodeURIComponent(id)}/read`,
    { method: "PATCH" },
  ).then((response) => response.data);
}
