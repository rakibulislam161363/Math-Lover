"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useRegistration } from "@/hooks";
import GoogleLoginComponent from "@/modules/google-login/GoogleLogin";
import { useLanguage } from "@/providers/language.provider";

export default function RegisterForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const { mutateAsync: register, isPending } = useRegistration();
  const [errorMessage, setErrorMessage] = useState("");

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
      router.push(`/verify-account?email=${encodeURIComponent(email)}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to register. Please try again.",
      );
    }
  }

  return (
    <>
      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium">
          {t("Full name")}
          <input
            name="fullName"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-300"
          />
        </label>
        <label className="block text-sm font-medium">
          {t("Email address")}
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-300"
          />
        </label>
        <label className="block text-sm font-medium">
          {t("Phone")} <span className="text-slate-400">{t("(optional)")}</span>
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            maxLength={32}
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-300"
          />
        </label>
        <label className="block text-sm font-medium">
          {t("Password")}
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            required
            minLength={8}
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-300"
          />
        </label>
        {errorMessage && (
          <p role="alert" className="text-sm text-rose-300">
            {t(errorMessage)}
          </p>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-violet-500 px-4 py-3 font-semibold hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? t("Creating account...") : t("Create an account")}
        </button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs text-slate-500">
        <span className="h-px flex-1 bg-white/10" />
        <span>{t("Or register with")}</span>
        <span className="h-px flex-1 bg-white/10" />
      </div>
      <div className="flex justify-center">
        <GoogleLoginComponent />
      </div>
      <p className="mt-6 text-center text-sm text-slate-400">
        {t("Already have an account?")}{" "}
        <Link href="/login" className="text-cyan-200">
          {t("Login")}
        </Link>
      </p>
    </>
  );
}