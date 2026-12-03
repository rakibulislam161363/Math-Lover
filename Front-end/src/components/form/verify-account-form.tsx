"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import apiClient from "@/src/lib/apiClient";

export default function VerifyAccountForm({
  initialEmail,
}: {
  initialEmail: string;
}) {
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    try {
      await apiClient("/api/auth/verify-registration", {
        method: "POST",
        body: {
          email: formData.get("email"),
          otp: formData.get("otp"),
        },
      });
      setIsVerified(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to verify your account.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isVerified) {
    return (
      <div className="mt-8 text-center">
        <p role="status" className="text-sm text-emerald-300">
          Account verified. You can now log in.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex rounded-xl bg-violet-500 px-5 py-3 font-semibold text-white hover:bg-violet-400"
        >
          Continue to login
        </Link>
      </div>
    );
  }

  return (
    <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
      <label className="block text-left text-sm font-medium">
        Email
        <input
          type="email"
          name="email"
          autoComplete="email"
          defaultValue={initialEmail}
          required
          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-300"
        />
      </label>
      <label className="block text-left text-sm font-medium">
        Verification code
        <input
          name="otp"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          minLength={6}
          maxLength={6}
          required
          placeholder="6-digit code"
          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center text-lg tracking-[0.35em] outline-none focus:border-cyan-300"
        />
      </label>
      {errorMessage && (
        <p role="alert" className="text-left text-sm text-rose-300">
          {errorMessage}
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-violet-500 px-4 py-3 font-semibold hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Verifying..." : "Verify account"}
      </button>
    </form>
  );
}