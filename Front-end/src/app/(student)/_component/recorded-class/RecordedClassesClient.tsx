"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Play } from "lucide-react";
import { getMyEnrollments } from "@/api/enrollment.api";
import { useLanguage } from "@/providers/language.provider";

export default function RecordedClassesClient() {
  const { t } = useLanguage();
  const enrollmentsQuery = useQuery({
    queryKey: ["my-enrollments"],
    queryFn: getMyEnrollments,
    retry: false,
  });
  const enrollments = (enrollmentsQuery.data ?? []).filter(
    (enrollment) =>
      enrollment.status === "ACTIVE" && enrollment.batch.status === "ACTIVE",
  );

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
      <section className="relative isolate overflow-hidden rounded-3xl border border-blue-400/15 bg-[#0B1730] shadow-[0_18px_60px_rgba(37,99,235,0.12)]">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_82%_20%,rgba(34,211,238,0.20),transparent_28%),linear-gradient(112deg,#0B1730_0%,#101F43_58%,#1D4ED8_150%)]" />
        <div className="px-5 py-6 sm:px-8">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            {t("Recorded Classes")}
          </h1>
          <p className="mt-1 text-xs text-slate-300 sm:text-sm">
            {t("Choose a course to watch its recorded lessons.")}
          </p>
        </div>
      </section>

      {enrollmentsQuery.isPending ? (
        <RecordedClassesSkeleton />
      ) : enrollmentsQuery.isError ? (
        <div className="mt-5 rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] px-5 py-6 text-sm text-rose-300">
          {t("Could not load your recorded classes.")}
        </div>
      ) : enrollments.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-blue-400/20 bg-[#0B1730] px-5 py-14 text-center">
          <BookOpen aria-hidden="true" className="mx-auto size-9 text-blue-300" />
          <p className="mt-3 font-semibold text-slate-200">
            {t("No active courses with recorded classes")}
          </p>
          <Link
            href="/dashboard/courses"
            className="mt-4 inline-flex h-10 items-center rounded-lg bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-500"
          >
            {t("View my courses")}
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {enrollments.map((enrollment) => {
            const course = enrollment.batch.course;

            return (
              <article
                key={enrollment.id}
                className="overflow-hidden rounded-2xl border border-[#1E3A8A]/55 bg-[#0B1730] shadow-[0_14px_40px_rgba(2,8,23,0.18)] transition hover:border-cyan-400/30"
              >
                <div className="relative flex h-40 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_70%_25%,rgba(34,211,238,0.25),transparent_28%),linear-gradient(135deg,#172554,#0e7490)]">
                  {course.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={course.thumbnailUrl}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <BookOpen aria-hidden="true" className="size-14 text-cyan-100/90" />
                  )}
                  <span className="absolute bottom-3 left-3 rounded-md border border-white/10 bg-[#07101f]/80 px-2 py-1 text-[10px] font-bold text-slate-100 backdrop-blur">
                    {t(course.classLevel)}
                  </span>
                </div>

                <div className="p-4">
                  <p className="text-xs font-semibold text-sky-300">
                    {enrollment.batch.title}
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-white">
                    {course.title}
                  </h2>
                  <Link
                    href={`/dashboard/recorded/${encodeURIComponent(enrollment.batchId)}`}
                    className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 text-xs font-bold text-white transition hover:from-blue-500 hover:to-cyan-400"
                  >
                    <Play aria-hidden="true" className="size-3.5 fill-current" />
                    {t("Open recorded classes")}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

function RecordedClassesSkeleton() {
  return <div aria-busy="true" aria-label="Loading recorded classes" className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((item) => <article key={item} className="overflow-hidden rounded-2xl border border-[#1E3A8A]/45 bg-[#0B1730]"><div className="h-40 animate-pulse bg-gradient-to-br from-blue-500/20 to-cyan-500/10" /><div className="space-y-3 p-4"><span className="block h-3 w-24 animate-pulse rounded bg-sky-300/15" /><span className="block h-5 w-3/4 animate-pulse rounded bg-white/10" /><span className="block h-10 animate-pulse rounded-lg bg-blue-400/15" /></div></article>)}</div>;
}
