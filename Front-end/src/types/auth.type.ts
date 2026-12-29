export interface RegistrationPayload {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface VerifyAccountPayload {
  email: string;
  otp: string;
}

export interface AuthenticatedUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
  avatarUrl?: string | null;
}

export interface CurrentUserResponse {
  data: {
    user: AuthenticatedUser;
  };
}
