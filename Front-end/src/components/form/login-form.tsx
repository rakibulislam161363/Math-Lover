"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLogin } from "@/hooks";
import { useLanguage } from "@/providers/language.provider";
import { toast } from "@/components/ui/toast";
import { getMe } from "@/api/auth.api";

function getLoginErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    if ("data" in error) {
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

    if (
      ("status" in error && error.status === 401) ||
      ("statusCode" in error && error.statusCode === 401)
    ) {
      return "Email or password is incorrect. If you just registered, verify your email first.";
    }
  }

  if (error instanceof Error && !error.message.startsWith("[POST]")) {
    return error.message;
  }

  return "Unable to log in. Please try again.";
}

export default function LoginForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutateAsync: login, isPending } = useLogin();
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);

    try {
      await login({
        email: String(formData.get("email")),
        password: String(formData.get("password")),
      });
      toast.add({
        title: t("Logged in Successfully"),
        description: t("Welcome back"),
        type: "success",
      });
      const currentUser = await getMe();
      await queryClient.invalidateQueries({ queryKey: ["user"] });
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      let destination = currentUser.data.user.role === "ADMIN" ? "/admin" : "/dashboard";
      if (
        redirect?.startsWith("/") &&
        !redirect.startsWith("//") &&
        !redirect.includes("\\")
      ) {
        destination = redirect;
      }
      router.push(destination);
    } catch (error) {
      const message = getLoginErrorMessage(error);
      setErrorMessage(message);
      toast.add({
        title: t("Login Failed"),
        description: t(message),
        type: "error",
      });
    }
  }

  return (
    <>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-xs font-medium text-slate-200">
          {t("Email address")}
          <span className="relative mt-2 block">
            <input
              type="email"
              name="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder="you@example.com"
              className="w-full rounded-lg border border-[#1b315b] bg-[#08152d] py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 hover:border-blue-400/50 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
              aria-label={t("Email address")}
            />
            <Mail aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </span>
        </label>
        <label className="block text-xs font-medium text-slate-200">
          {t("Password")}
          <span className="relative mt-2 block">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              required
              placeholder={t("Enter your password")}
              className="w-full rounded-lg border border-[#1b315b] bg-[#08152d] py-3 pl-10 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 hover:border-blue-400/50 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
            />
            <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={t(showPassword ? "Hide password" : "Show password")}
              aria-pressed={showPassword}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Eye aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </span>
        </label>
        <div className="-mt-1 flex justify-end">
          <Link href="/forgot-password" className="text-xs font-semibold text-blue-300 transition hover:text-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400">
            {t("Forgot password?")}
          </Link>
        </div>
        {errorMessage && (
          <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
            {t(errorMessage)}
          </p>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="group flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0866ff] to-[#0649ed] px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,91,255,0.26)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? t("Signing you in...") : t("Sign in")}
          {!isPending && <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>}
        </button>
      </form>
    </>
  );
}
