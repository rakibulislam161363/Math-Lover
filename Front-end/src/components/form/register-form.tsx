"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import apiClient from "@/src/lib/apiClient";

export default function RegisterForm() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email"));

    try {
      await apiClient("/api/auth/register", {
        method: "POST",
        body: {
          fullName: formData.get("fullName"),
          email,
          password: formData.get("password"),
          phone: formData.get("phone") || undefined,
        },
      });
      router.push(`/verify-account?email=${encodeURIComponent(email)}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to register. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium">
          Full name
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
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-300"
          />
        </label>
        <label className="block text-sm font-medium">
          Phone <span className="text-slate-400">(optional)</span>
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            maxLength={32}
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-300"
          />
        </label>
        <label className="block text-sm font-medium">
          Password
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
            {errorMessage}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-violet-500 px-4 py-3 font-semibold hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link href="/login" className="text-cyan-200">
          Login
        </Link>
      </p>
    </>
  );
}