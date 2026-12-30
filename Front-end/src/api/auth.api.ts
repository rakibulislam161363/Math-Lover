import apiClient from "@/lib/apiClient";
import {
  LoginPayload,
  RegistrationPayload,
  VerifyAccountPayload,
  CurrentUserResponse,
} from "@/types";

export function userLogin(payload: LoginPayload) {
  return apiClient("/api/auth/login", { method: "POST", body: payload });
}

export function verifyAccount(payload: VerifyAccountPayload) {
  return apiClient("/auth/verify-email", { method: "POST", body: payload });
}

export function userRegistration(payload: RegistrationPayload) {
  return apiClient("/api/auth/register", { method: "POST", body: payload });
}

export function userLogout() {
  return apiClient("/api/auth/logout", { method: "POST" });
}

export function getMe() {
  return apiClient<CurrentUserResponse>("/api/auth/me");
}

export function googleOAuth(payload: { idToken: string }) {
  return apiClient("/api/auth/google-login", { method: "POST", body: payload });
}

export function requestPasswordReset(email: string) {
  return apiClient("/api/auth/forgot-password", { method: "POST", body: { email } });
}

export function resetPassword(payload: { email: string; otp: string; newPassword: string }) {
  return apiClient("/api/auth/reset-password", { method: "POST", body: payload });
}
