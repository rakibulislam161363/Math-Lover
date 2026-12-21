"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import { useRegistration } from "@/hooks";
import GoogleLoginComponent, {
  isGoogleOAuthConfigured,
} from "@/modules/google-login/GoogleLogin";
import { useLanguage } from "@/providers/language.provider";

export default function RegisterForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const { mutateAsync: register, isPending } = useRegistration();
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email"));
    const phone = String(formData.get("phone") ?? "");

    try {
      await register({
        fullName: String(formData.get("fullName")),
        email,
        password: String(formData.get("password")),
        phone: phone || undefined,
      });
      const verificationParams = new URLSearchParams({ email });
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      if (redirect) verificationParams.set("redirect", redirect);
      router.push(`/verify-account?${verificationParams.toString()}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to register. Please try again.",
      );
    }
  }

  return (
    <>
      <form className="mt-5 space-y-3" onSubmit={handleSubmit}>
        <label className="block text-xs font-medium text-slate-200">
          {t("Full name")}
          <span className="relative mt-1.5 block">
            <input
              name="fullName"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              placeholder={t("Full name")}
              className="w-full rounded-lg border border-[#1b315b] bg-[#08152d] py-2.5 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-500 hover:border-blue-400/50 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
            />
            <UserRound aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </span>
        </label>
        <label className="block text-xs font-medium text-slate-200">
          {t("Email address")}
          <span className="relative mt-1.5 block">
            <input
              type="email"
              name="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder={t("Email address")}
              className="w-full rounded-lg border border-[#1b315b] bg-[#08152d] py-2.5 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-500 hover:border-blue-400/50 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
            />
            <Mail aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </span>
        </label>
        <label className="block text-xs font-medium text-slate-200">
          {t("Phone")} <span className="text-slate-400">{t("(optional)")}</span>
          <span className="relative mt-1.5 block">
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              maxLength={32}
              placeholder={t("Phone")}
              className="w-full rounded-lg border border-[#1b315b] bg-[#08152d] py-2.5 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-500 hover:border-blue-400/50 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
            />
            <Phone aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </span>
        </label>
        <label className="block text-xs font-medium text-slate-200">
          {t("Password")}
          <span className="relative mt-1.5 block">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder={t("Password")}
              className="w-full rounded-lg border border-[#1b315b] bg-[#08152d] py-2.5 pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-slate-500 hover:border-blue-400/50 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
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
        {errorMessage && (
          <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">
            {t(errorMessage)}
          </p>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-gradient-to-r from-[#0866ff] to-[#0649ed] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,91,255,0.26)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? t("Creating account...") : t("Register")}
        </button>
      </form>
      {isGoogleOAuthConfigured && (
        <>
          <div className="my-4 flex items-center gap-3 text-[10px] text-slate-500">
            <span className="h-px flex-1 bg-[#1a2c4b]" />
            <span>{t("Or register with")}</span>
            <span className="h-px flex-1 bg-[#1a2c4b]" />
          </div>
          <div className="flex min-h-10 justify-center">
            <GoogleLoginComponent />
          </div>
        </>
      )}
      <p className="mt-4 text-center text-xs text-slate-400">
        {t("Already have an account?")}{" "}
        <Link href="/login" className="font-semibold text-blue-300 transition hover:text-blue-200">
          {t("Login")}
        </Link>
      </p>
    </>
  );
}