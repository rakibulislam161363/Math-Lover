"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useLogin } from "@/hooks";
import { useLanguage } from "@/providers/language.provider";
import { toast } from "@/components/ui/toast";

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
      router.push("/dashboard");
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
      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-200">
          {t("Email address")}
          <span className="relative mt-2.5 block">
            <input
              type="email"
              name="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/10 bg-[#07151c]/80 py-3.5 pl-11 pr-4 text-white outline-none transition placeholder:text-slate-500 hover:border-white/20 focus:border-cyan-300/70 focus:ring-4 focus:ring-cyan-300/10"
              aria-label={t("Email address")}
            />
            <Mail aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </span>
        </label>
        <label className="block text-sm font-medium text-slate-200">
          {t("Password")}
          <span className="relative mt-2.5 block">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              required
              placeholder={t("Enter your password")}
              className="w-full rounded-xl border border-white/10 bg-[#07151c]/80 py-3.5 pl-11 pr-12 text-white outline-none transition placeholder:text-slate-500 hover:border-white/20 focus:border-cyan-300/70 focus:ring-4 focus:ring-cyan-300/10"
            />
            <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={t(showPassword ? "Hide password" : "Show password")}
              aria-pressed={showPassword}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Eye aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </span>
        </label>
        {errorMessage && (
          <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
            {t(errorMessage)}
          </p>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-sky-400 px-4 py-3.5 font-semibold text-[#041116] shadow-[0_8px_28px_rgba(34,211,238,0.16)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? t("Signing you in...") : t("Sign in")}
          {!isPending && <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>}
        </button>
      </form>
      <p className="mt-7 text-center text-sm text-slate-400">
        {t("New to Math Lover?")}{" "}
        <Link href="/register" className="font-semibold text-cyan-200 transition hover:text-cyan-100">
          {t("Create an account")}
        </Link>
      </p>
    </>
  );
}