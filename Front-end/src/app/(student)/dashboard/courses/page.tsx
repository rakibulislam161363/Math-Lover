"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useQueries, useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  CalendarDays,
  Clock3,
  EllipsisVertical,
  Play,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { getMyEnrollments, type Enrollment } from "@/api/enrollment.api";
import { getBatchSessions, type LiveSession } from "@/api/live-classes.api";
import { useLanguage } from "@/providers/language.provider";

function formatDate(value: string | null, language: "bn" | "en") {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatTime(value: string, language: "bn" | "en") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Time unavailable";
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function statusLabel(status: string) {
  if (status === "ACTIVE") return "Active Batch";
  if (status === "PENDING") return "Pending Batch";
  if (status === "COMPLETED") return "Completed Batch";
  if (status === "SUSPENDED") return "Suspended";
  if (status === "CANCELLED") return "Cancelled";
  return status.replaceAll("_", " ");
}

function CourseCard({
  enrollment,
  sessions,
}: {
  enrollment: Enrollment;
  sessions: LiveSession[];
}) {
  const { t, language } = useLanguage();
  const course = enrollment.batch.course;
  const nextSession = sessions
    .filter((session) =>
      session.status !== "CANCELLED" &&
      session.status !== "COMPLETED"
    )
    .sort((a, b) =>
      new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    )[0];

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#1E3A8A]/55 bg-[#0B1730] shadow-[0_14px_40px_rgba(2,8,23,0.18)] transition hover:border-cyan-400/30">
      <div className="grid sm:grid-cols-[150px_minmax(0,1fr)_220px]">
        <div className="relative min-h-32 overflow-hidden border-b border-white/[0.06] bg-[radial-gradient(circle_at_70%_25%,rgba(34,211,238,0.25),transparent_28%),linear-gradient(135deg,#172554,#0e7490)] sm:min-h-[150px] sm:border-b-0 sm:border-r">
          {course.thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={course.thumbnailUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <BookOpen aria-hidden="true" className="size-16 text-cyan-200/90" />
            </div>
          )}
          <span className="absolute bottom-3 left-3 rounded-md border border-white/10 bg-[#07101f]/80 px-2 py-1 text-[10px] font-bold text-slate-200 backdrop-blur">
            {t(course.classLevel)}
          </span>
        </div>

        <div className="min-w-0 px-4 py-4 sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold text-sky-300">
                {t(course.classLevel)}
              </p>
              <h2 className="mt-1 truncate text-base font-bold text-white sm:text-lg">
                {course.title}
              </h2>
            </div>
            <EllipsisVertical aria-hidden="true" className="size-5 shrink-0 text-slate-500" />
          </div>

          <p className="mt-1 truncate text-xs text-slate-400">
            {enrollment.batch.title}
          </p>

          {nextSession ? (
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <CalendarDays aria-hidden="true" className="size-3.5 text-blue-300" />
                {formatDate(nextSession.startsAt, language)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock3 aria-hidden="true" className="size-3.5 text-blue-300" />
                {formatTime(nextSession.startsAt, language)}
              </span>
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-500">
              <CalendarDays aria-hidden="true" className="size-3.5 text-slate-500" />
              {t("No upcoming class")}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between border-t border-white/[0.06] bg-[#0A1327] px-4 py-4 sm:border-l sm:border-t-0">
          <div>
            <span className={`inline-flex rounded-md px-2 py-1 text-[10px] font-bold ${
              enrollment.status === "ACTIVE"
                ? "bg-emerald-500/15 text-emerald-300"
                : enrollment.status === "PENDING"
                  ? "bg-amber-500/15 text-amber-300"
                  : enrollment.status === "COMPLETED"
                    ? "bg-blue-500/15 text-blue-300"
                    : "bg-slate-500/15 text-slate-300"
            }`}>
              ✓ {t(statusLabel(enrollment.status))}
            </span>
            {nextSession && (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-300">
                <Clock3 aria-hidden="true" className="size-3.5 text-cyan-300" />
                {formatTime(nextSession.startsAt, language)} - {formatTime(nextSession.endsAt, language)}
              </p>
            )}
          </div>
          {enrollment.status === "ACTIVE" ? (
            <Link
              href="/dashboard/recorded"
              className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 text-xs font-bold text-white transition hover:from-blue-500 hover:to-cyan-400"
            >
              <Play aria-hidden="true" className="size-3.5 fill-current" />
              {t("Continue Learning")}
            </Link>
          ) : (
            <div className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-xs font-semibold text-slate-400">
              {t("Learning unavailable")}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function CoursesContent() {
  const { t, language } = useLanguage();
  const searchParams = useSearchParams();
  const view = searchParams.get("view");
  const title =
    view === "assignments"
      ? t("Assignments")
      : view === "materials"
        ? t("Materials")
        : view === "invoices"
          ? t("Invoices")
          : t("My courses");
  const description =
    view === "assignments"
      ? t("View and complete your course assignments.")
      : view === "materials"
        ? t("Open materials shared for your courses.")
        : view === "invoices"
          ? t("View your invoices and payment status.")
          : t("Your enrolled courses will appear here.");

  const enrollmentsQuery = useQuery({
    queryKey: ["my-enrollments"],
    queryFn: getMyEnrollments,
    retry: false,
  });
  const enrollments = (enrollmentsQuery.data ?? []).filter(
    (enrollment) =>
      enrollment.status === "ACTIVE" &&
      enrollment.batch.status === "ACTIVE",
  );
  const sessionQueries = useQueries({
    queries: enrollments.map((enrollment) => ({
      queryKey: ["batch-sessions", enrollment.batchId],
      queryFn: () => getBatchSessions(enrollment.batchId),
      retry: false,
    })),
  });

  if (view) {
    return (
      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
        <section className="overflow-hidden rounded-3xl border border-blue-400/15 bg-[#0B1730]">
          <div className="border-b border-white/[0.06] px-5 py-5">
            <h1 className="text-2xl font-bold text-white">{title}</h1>
            <p className="mt-1 text-sm text-slate-400">{description}</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
      <section className="relative isolate overflow-hidden rounded-3xl border border-blue-400/15 bg-[#0B1730] shadow-[0_18px_60px_rgba(37,99,235,0.12)]">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_82%_20%,rgba(34,211,238,0.20),transparent_28%),linear-gradient(112deg,#0B1730_0%,#101F43_58%,#1D4ED8_150%)]" />
        <div className="flex min-h-32 items-center justify-between px-5 py-6 sm:px-8">
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">{t("My Courses")}</h1>
            <p className="mt-1 text-xs text-slate-300 sm:text-sm">
              {t("Continue your learning journey with MathLover")}
            </p>
          </div>
          <div className="hidden text-right text-lg font-medium italic text-blue-100/90 sm:block">
            {t("Learn Math.")}<br />{t("Build a Better Future!")}
          </div>
        </div>
      </section>

      {enrollmentsQuery.isPending ? (
        <CourseListSkeleton />
      ) : enrollmentsQuery.isError ? (
        <div className="mt-5 rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] px-5 py-6 text-sm text-rose-300">
          {t("Could not load your courses.")}
        </div>
      ) : enrollments.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-blue-400/20 bg-[#0B1730] px-5 py-14 text-center">
          <BookOpen aria-hidden="true" className="mx-auto size-9 text-blue-300" />
          <p className="mt-3 font-semibold text-slate-200">{t("No enrolled courses")}</p>
          <Link href="/batches" className="mt-4 inline-flex h-10 items-center rounded-lg bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-500">
            {t("Browse batches")}
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid gap-4">
          {enrollments.map((enrollment, index) => (
            <CourseCard
              key={enrollment.id}
              enrollment={enrollment}
              sessions={sessionQueries[index]?.data ?? []}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default function CoursesPage() {
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8"><div aria-busy="true"><div className="h-32 animate-pulse rounded-3xl border border-blue-400/15 bg-[#0B1730]" /><div className="mt-5"><CourseListSkeleton /></div></div></main>}>
      <CoursesContent />
    </Suspense>
  );
}

function CourseListSkeleton() {
  return <div aria-hidden="true" className="mt-5 grid gap-4">{[0, 1].map((item) => <div key={item} className="grid overflow-hidden rounded-2xl border border-[#1E3A8A]/40 bg-[#0B1730] sm:grid-cols-[150px_minmax(0,1fr)_220px]"><div className="h-32 animate-pulse bg-gradient-to-br from-blue-500/20 to-cyan-500/10 sm:h-40" /><div className="space-y-3 p-4 sm:p-5"><span className="block h-3 w-16 animate-pulse rounded bg-sky-300/15" /><span className="block h-5 w-3/4 animate-pulse rounded bg-white/10" /><span className="block h-3 w-1/2 animate-pulse rounded bg-slate-300/10" /><div className="flex gap-4 pt-2"><span className="h-3 w-20 animate-pulse rounded bg-slate-300/10" /><span className="h-3 w-16 animate-pulse rounded bg-slate-300/10" /></div></div><div className="flex flex-col justify-between border-t border-white/[.06] p-4 sm:border-l sm:border-t-0"><span className="h-6 w-20 animate-pulse rounded-md bg-emerald-400/10" /><span className="mt-5 h-10 animate-pulse rounded-lg bg-blue-400/15" /></div></div>)}</div>;
}
