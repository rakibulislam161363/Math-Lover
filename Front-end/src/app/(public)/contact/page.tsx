"use client";

import Link from "next/link";
import { useLanguage } from "@/providers/language.provider";

export default function ContactPage() {
  const { t } = useLanguage();

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-14 sm:px-10">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">
        {t("We are here to help")}
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
        {t("Contact and admissions")}
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-slate-300">
        {t("Looking for course or admission information? Review available batches and their fees, then create an account to begin registration.")}
      </p>
      <div className="mt-9 grid gap-5 sm:grid-cols-2">
        <section className="rounded-3xl border border-white/10 bg-[#07151c] p-6">
          <h2 className="text-lg font-semibold text-white">{t("Admission questions")}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            {t("Batch details include current monthly fees, start dates, and class schedules where available.")}
          </p>
          <Link href="/batches" className="mt-5 inline-flex font-semibold text-cyan-200 hover:underline">
            {t("View open batches")}
          </Link>
        </section>
        <section className="rounded-3xl border border-white/10 bg-[#07151c] p-6">
          <h2 className="text-lg font-semibold text-white">{t("Account help")}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            {t("Sign in to manage your account or register to start the admission process.")}
          </p>
          <div className="mt-5 flex gap-4">
            <Link href="/login" className="font-semibold text-cyan-200 hover:underline">
              {t("Login")}
            </Link>
            <Link href="/register" className="font-semibold text-cyan-200 hover:underline">
              {t("Register")}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
