import apiClient from "@/lib/apiClient";

export interface ContactMessagePayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function submitContactMessage(payload: ContactMessagePayload) {
  return apiClient("/api/contact", { method: "POST", body: payload });
}
