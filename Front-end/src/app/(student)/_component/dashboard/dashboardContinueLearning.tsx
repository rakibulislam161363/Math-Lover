"use client";

import Link from "next/link";
import { CalendarDays, Clock3, Laptop2, Play, Video } from "lucide-react";
import type { Enrollment } from "@/api/enrollment.api";
import type { LiveSession } from "@/api/live-classes.api";
import { useLanguage } from "@/providers/language.provider";

type DashboardContinueLearningProps = {
  enrollments: Enrollment[];
  activeEnrollment?: Enrollment;
  upcomingSession?: LiveSession;
  sessionEnrollment?: Enrollment;
  learningProgress: number | null;
  enrollmentPending: boolean;
  sessionPending: boolean;
  onJoin: (session: LiveSession) => void;
};

function formatDate(value: string, language: "en" | "bn", t: (value: string) => string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return t("Date unavailable");
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatTime(value: string, language: "en" | "bn", t: (value: string) => string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return t("Time unavailable");
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function DashboardContinueLearning({
  enrollments,
  activeEnrollment,
  upcomingSession,
  sessionEnrollment,
  learningProgress,
  enrollmentPending,
  sessionPending,
  onJoin,
}: DashboardContinueLearningProps) {
  const { t, language } = useLanguage();
  const course = activeEnrollment?.batch.course;
  const progress = learningProgress ?? 0;

  return (
    <section id="recorded-classes" className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
      <article className="rounded-2xl border border-[#1E3A8A]/55 bg-[#0B1730] px-4 py-4 transition hover:border-cyan-400/25 sm:px-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300">
              <Play aria-hidden="true" className="size-4 fill-current" />
            </span>
            <h2 className="text-sm font-bold text-white">{t("Continue Learning")}</h2>
          </div>
          <Link href="/dashboard/courses" className="flex items-center gap-1 text-xs font-semibold text-blue-300 hover:text-cyan-300">
            {t("View All")} <span aria-hidden="true">→</span>
          </Link>
        </div>

        {enrollmentPending ? (
          <div className="mt-4 grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
            <div>
              <span className="block h-5 w-44 max-w-full animate-pulse rounded-md bg-white/[0.07]" />
              <span className="mt-2 block h-3 w-36 animate-pulse rounded-md bg-slate-300/10" />
              <span className="mt-3 block h-3 w-28 animate-pulse rounded-md bg-slate-300/10" />
            </div>
            <div>
              <span className="block h-3 w-full animate-pulse rounded-md bg-slate-300/10" />
              <span className="mt-2 block h-2 w-full animate-pulse rounded-full bg-white/[0.07]" />
              <span className="mt-3 block h-9 w-full animate-pulse rounded-lg bg-blue-400/10" />
            </div>
          </div>
        ) : course ? (
          <div className="mt-4 grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-white">{course.title}</h3>
                <span className="rounded-md border border-blue-300/10 bg-[#132A55] px-2 py-1 text-[10px] font-semibold text-slate-200">
                  {course.classLevel}
                </span>
                <span className="rounded-md border border-emerald-300/10 bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-300">
                  {t("Active Batch")}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {course.title} · {activeEnrollment?.batch.title}
              </p>
              <p className="mt-2 text-xs text-slate-500">{t("Last lesson:")} {activeEnrollment?.batch.title}</p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-slate-400">{t("Progress")}</span>
                <span className="font-bold text-sky-300">{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
              <Link
                href="/dashboard/recorded"
                className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 text-xs font-bold text-white transition hover:from-blue-500 hover:to-cyan-400"
              >
                <Play aria-hidden="true" className="size-3.5 fill-current" /> {t("Continue Learning")}
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex min-h-[82px] items-center justify-between rounded-xl border border-dashed border-blue-400/20 px-4">
            <p className="text-xs text-slate-400">
              {enrollments.length ? t("No active course available.") : t("Enroll in a batch to start learning.")}
            </p>
            <Link href="/batches" className="ml-3 shrink-0 text-xs font-bold text-blue-300">
              {t("Browse Courses")}
            </Link>
          </div>
        )}
      </article>

      <article id="live-class" className="rounded-2xl border border-[#1E3A8A]/55 bg-[#0B1730] px-4 py-4 transition hover:border-cyan-400/25 sm:px-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-300">
              <Video aria-hidden="true" className="size-4" />
            </span>
            <h2 className="text-sm font-bold text-white">{t("Upcoming Live Classes")}</h2>
          </div>
          <Link href="/dashboard/live-classes" className="flex items-center gap-1 text-xs font-semibold text-blue-300 hover:text-cyan-300">
            {t("View Schedule")} <span aria-hidden="true">→</span>
          </Link>
        </div>

        {sessionPending ? (
          <div className="mt-4 grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_150px]">
            <div>
              <span className="block h-5 w-16 animate-pulse rounded-md bg-emerald-400/10" />
              <span className="mt-2 block h-4 w-44 max-w-full animate-pulse rounded-md bg-white/[0.07]" />
              <span className="mt-2 block h-3 w-36 animate-pulse rounded-md bg-slate-300/10" />
            </div>
            <div>
              <span className="block h-3 w-24 animate-pulse rounded-md bg-slate-300/10" />
              <span className="mt-2 block h-3 w-32 animate-pulse rounded-md bg-slate-300/10" />
              <span className="mt-3 block h-9 w-full animate-pulse rounded-lg bg-blue-400/10" />
            </div>
          </div>
        ) : upcomingSession ? (
          <div className="mt-4 grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_auto]">
            <div className="min-w-0">
              <span className="inline-flex rounded-md bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-300">
                {t("Upcoming")}
              </span>
              <h3 className="mt-2 truncate text-sm font-bold text-white">{upcomingSession.topic || upcomingSession.title}</h3>
              <p className="mt-1 truncate text-xs text-slate-400">
                {sessionEnrollment?.batch.course.title || t("Your batch")} · {sessionEnrollment?.batch.title || t("Live class")}
              </p>
            </div>
            <div className="min-w-[150px]">
              <p className="flex items-center gap-1.5 text-xs text-slate-300">
                <CalendarDays aria-hidden="true" className="size-3.5 text-blue-300" />
                {formatDate(upcomingSession.startsAt, language, t)}
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-300">
                <Clock3 aria-hidden="true" className="size-3.5 text-blue-300" />
                {formatTime(upcomingSession.startsAt, language, t)} - {formatTime(upcomingSession.endsAt, language, t)}
              </p>
              {upcomingSession.joinAvailable ? (
                <button
                  type="button"
                  onClick={() => onJoin(upcomingSession)}
                  className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 text-xs font-bold text-white"
                >
                  <Laptop2 aria-hidden="true" className="size-3.5" /> {t("Join Live")}
                </button>
              ) : (
                <p className="mt-3 text-center text-[11px] text-slate-500">{t("Join opens before class starts")}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-4 flex min-h-[82px] items-center rounded-xl border border-dashed border-blue-400/20 px-4 text-xs text-slate-400">
            {t("No upcoming live class available.")}
          </div>
        )}
      </article>
    </section>
  );
}
