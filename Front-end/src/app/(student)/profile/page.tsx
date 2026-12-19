"use client";

import Link from "next/link";
import { useGetMe } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";

export default function StudentProfilePage() {
  const { t } = useLanguage();
  const { data, isPending, isError } = useGetMe();
  const user = data?.data.user;

  if (isPending) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <p role="status" className="text-sm text-slate-400">
          {t("Loading your profile...")}
        </p>
      </main>
    );
  }

  if (isError || !user) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <p role="alert" className="text-sm text-rose-300">
          {t("Could not load your profile.")}
        </p>
        <Link href="/login" className="mt-4 inline-block text-sm text-cyan-300 hover:text-cyan-200">
          {t("Sign in")}
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b151b]">
        <div className="border-b border-white/10 px-5 py-5 sm:px-7">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-300">
            {t("Student dashboard")}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">
            {t("My Profile")}
          </h1>
        </div>
        <dl className="divide-y divide-white/10 px-5 sm:px-7">
          <div className="grid gap-1 py-4 sm:grid-cols-[150px_1fr] sm:gap-4">
            <dt className="text-sm text-slate-400">{t("Full name")}</dt>
            <dd className="text-sm font-medium text-slate-100">{user.fullName}</dd>
          </div>
          <div className="grid gap-1 py-4 sm:grid-cols-[150px_1fr] sm:gap-4">
            <dt className="text-sm text-slate-400">{t("Email address")}</dt>
            <dd className="break-all text-sm font-medium text-slate-100">{user.email}</dd>
          </div>
          <div className="grid gap-1 py-4 sm:grid-cols-[150px_1fr] sm:gap-4">
            <dt className="text-sm text-slate-400">{t("Account type")}</dt>
            <dd className="text-sm font-medium text-slate-100">
              {t(user.role === "ADMIN" ? "Admin" : "Student")}
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
