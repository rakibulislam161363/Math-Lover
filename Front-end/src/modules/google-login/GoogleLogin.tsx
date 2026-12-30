"use client";

import { toast } from "@/components/ui/toast";
import { getMe } from "@/api/auth.api";
import { useGoogleOAuth } from "@/hooks";
import { GoogleLogin } from "@react-oauth/google";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

export const isGoogleOAuthConfigured = Boolean(
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
);

function getGoogleOAuthErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const responseData = error.data;
    if (
      typeof responseData === "object" &&
      responseData !== null &&
      "message" in responseData &&
      typeof responseData.message === "string"
    ) {
      return responseData.message;
    }
  }

  if (error instanceof Error && !error.message.startsWith("[POST]")) {
    return error.message;
  }

  return "Something went wrong. Please try again";
}

export default function GoogleLoginComponent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate: googleLogin } = useGoogleOAuth();

  if (!isGoogleOAuthConfigured) {
    return null;
  }

  const handleGoogleSuccess = (credentialResponse: { credential?: string }) => {
    const idToken = credentialResponse.credential;

    if (!idToken) {
      toast.add({
        title: "Google OAuth Failed",
        description: "Something went wrong. Please try again",
        type: "error",
      });
      return;
    }

    googleLogin(
      { idToken },
      {
        onSuccess: async () => {
          const currentUser = await getMe();
          await queryClient.invalidateQueries({ queryKey: ["user"] });
          toast.add({
            title: "Logged in Successfully",
            description: "Welcome back",
            type: "success",
          });
          router.push(currentUser.data.user.role === "ADMIN" ? "/admin" : "/dashboard");
        },
        onError: (err) => {
          toast.add({
            title: "Google OAuth Failed",
            description: getGoogleOAuthErrorMessage(err),
            type: "error",
          });
        },
      },
    );
  };

  const handleGoogleError = () => {
    toast.add({
      title: "Google OAuth Failed",
      description: "Something went wrong. Please try again",
      type: "error",
    });
  };

  return (
    <GoogleLogin
      theme="outline"
      shape="pill"
      text="continue_with"
      onSuccess={handleGoogleSuccess}
      onError={handleGoogleError}
    />
  );
}
