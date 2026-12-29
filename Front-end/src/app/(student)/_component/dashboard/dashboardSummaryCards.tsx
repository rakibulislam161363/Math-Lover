"use client";

import Link from "next/link";
import { Bell, BrainCircuit, CreditCard, ListChecks } from "lucide-react";
import type { StudentPayment } from "@/api/payments.api";
import type { StudentNotification } from "@/api/notifications.api";
import { useLanguage } from "@/providers/language.provider";

type DashboardSummaryCardsProps = {
  pendingAssignments: number;
  availableQuizzes: number;
  activeEnrollmentTitle?: string;
  monthlyFee?: string | number;
  payments: StudentPayment[];
  notifications: StudentNotification[];
  assignmentsPending: boolean;
  paymentPending: boolean;
  noticesPending: boolean;
};

function formatDate(value: string | null | undefined, language: "en" | "bn", t: (value: string) => string) {
  if (!value) return t("Date unavailable");
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return t("Date unavailable");
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export default function DashboardSummaryCards({
  pendingAssignments,
  availableQuizzes,
  activeEnrollmentTitle,
  monthlyFee,
  payments,
  notifications,
  assignmentsPending,
  paymentPending,
  noticesPending,
}: DashboardSummaryCardsProps) {
  const { t, language } = useLanguage();
  const latestPayment = payments[0];
  const paid = latestPayment?.status === "SUCCESS";

  return (
    <section className="mt-5 grid grid-cols-1 gap-4">
      <article id="quizzes" className="rounded-2xl border border-[#1E3A8A]/55 bg-[#0B1730] px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10 text-sky-300">
              <ListChecks aria-hidden="true" className="size-4" />
            </span>
            <h2 className="text-sm font-bold text-white">{t("Assignments & Quizzes")}</h2>
          </div>
        </div>

        {assignmentsPending ? (
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[0, 1].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#111C33] px-3 py-3">
                <span className="size-9 shrink-0 animate-pulse rounded-lg bg-blue-400/10" />
                <div className="min-w-0 flex-1">
                  <span className="block h-5 w-8 animate-pulse rounded-md bg-white/[0.08]" />
                  <span className="mt-2 block h-3 w-20 max-w-full animate-pulse rounded-md bg-slate-300/10" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link
              href="/dashboard/assignments"
              className="group flex items-center gap-3 rounded-xl border border-blue-400/10 bg-[#111C33] px-3 py-3 transition hover:border-cyan-400/35 hover:bg-cyan-400/[0.08]"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-300">
                <ListChecks aria-hidden="true" className="size-4" />
              </span>
              <div>
                <p className="text-lg font-bold leading-none text-slate-100 transition group-hover:text-cyan-100">{String(pendingAssignments).padStart(2, "0")}</p>
                <p className="mt-1 text-[10px] text-slate-400">{t("Pending Assignments")}</p>
                <p className="mt-1 text-[10px] font-semibold text-blue-300">{t("View Tasks")} →</p>
              </div>
            </Link>

            <Link
              href="/dashboard/quizzes"
              className="group flex items-center gap-3 rounded-xl border border-blue-400/10 bg-[#111C33] px-3 py-3 transition hover:border-violet-400/35 hover:bg-violet-400/[0.09]"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300">
                <BrainCircuit aria-hidden="true" className="size-4" />
              </span>
              <div>
                <p className="text-lg font-bold leading-none text-slate-100 transition group-hover:text-violet-200">{String(availableQuizzes).padStart(2, "0")}</p>
                <p className="mt-1 text-[10px] text-slate-400">{t("Available Quizzes")}</p>
                <p className="mt-1 text-[10px] font-semibold text-violet-300">{t("Start Quiz")} →</p>
              </div>
            </Link>
          </div>
        )}
      </article>

      <article id="payment-summary" className="rounded-2xl border border-[#1E3A8A]/55 bg-[#0B1730] px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-300">
              <CreditCard aria-hidden="true" className="size-4" />
            </span>
            <h2 className="text-sm font-bold text-white">{t("Payment Overview")}</h2>
          </div>
          <span className={`rounded-full px-2 py-1 text-[9px] font-bold ${
            paid ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"
          }`}>
            {latestPayment ? t(latestPayment.status) : t("No Payment")}
          </span>
        </div>

        {paymentPending ? (
          <div className="mt-4">
            <span className="block h-6 w-28 animate-pulse rounded-md bg-white/[0.08]" />
            <span className="mt-2 block h-3 w-36 animate-pulse rounded-md bg-slate-300/10" />
            <span className="mt-3 block h-8 w-36 animate-pulse rounded-lg bg-blue-400/10" />
          </div>
        ) : activeEnrollmentTitle ? (
          <div className="mt-4">
            <p className="text-xl font-bold text-white">
              ৳{Number(monthlyFee ?? 0).toLocaleString(language === "bn" ? "bn-BD" : "en-US")} <span className="text-[10px] font-medium text-slate-400">/{t("Month")}</span>
            </p>
            <p className="mt-1 text-[10px] text-slate-400">{t("Last Payment")}: {latestPayment ? t(latestPayment.status) : t("No Payment")}</p>
            <Link
              href="/dashboard#payment-summary"
              className="mt-3 inline-flex h-8 items-center rounded-lg border border-blue-400/15 bg-blue-500/10 px-3 text-[11px] font-bold text-blue-300"
            >
              {t("View Payment History")}
            </Link>
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-dashed border-blue-400/20 p-3 text-xs text-slate-400">
            {t("Payment overview appears after enrollment.")}
          </p>
        )}
      </article>

      <article id="notices" className="rounded-2xl border border-[#1E3A8A]/55 bg-[#0B1730] px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300">
              <Bell aria-hidden="true" className="size-4" />
            </span>
            <h2 className="text-sm font-bold text-white">{t("Latest Notices")}</h2>
          </div>
          <Link href="/dashboard/notices" className="text-[11px] font-semibold text-blue-300 hover:text-cyan-300">
            {t("View All")} →
          </Link>
        </div>

        {noticesPending ? (
          <div className="mt-4 space-y-3">
            {[0, 1].map((item) => (
              <div key={item} className="flex gap-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 animate-pulse rounded-full bg-blue-400/30" />
                <div className="flex-1">
                  <span className="block h-3 w-40 max-w-full animate-pulse rounded-md bg-white/[0.07]" />
                  <span className="mt-2 block h-2.5 w-20 animate-pulse rounded-md bg-slate-300/10" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length ? (
          <div className="mt-4 space-y-2.5">
            {notifications.slice(0, 2).map((notification) => (
              <div key={notification.id} className="flex gap-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-blue-400" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-200">{notification.title}</p>
                  <p className="mt-1 text-[10px] text-slate-500">{formatDate(notification.createdAt, language, t)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-dashed border-blue-400/20 p-3 text-xs text-slate-400">
            {t("No new notices.")}
          </p>
        )}
      </article>
    </section>
  );
}
