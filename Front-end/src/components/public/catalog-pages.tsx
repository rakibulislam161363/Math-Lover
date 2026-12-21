"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock3,
  GraduationCap,
  LoaderCircle,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  getPublicBatch,
  getPublicBatches,
  getPublicCourse,
  getPublicCourses,
  type PublicBatch,
  type PublicCourse,
} from "@/lib/public-catalog";
import { formatClassLevel } from "@/lib/i18n";
import { useLanguage } from "@/providers/language.provider";
import CourseClassesSection from "@/app/(public)/_component/courses/courseClassesSection";
import BatchesSection from "@/app/(public)/_component/batches/batchesSection";

function formatNumber(value: number, language: "bn" | "en") {
  return value.toLocaleString(language === "bn" ? "bn-BD" : "en-BD");
}

function formatScheduleTime(time: string, language: "bn" | "en") {
  const [hours, minutes] = time.split(":").map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return time;

  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString(
    language === "bn" ? "bn-BD" : "en-US",
    { hour: "numeric", minute: "2-digit" },
  );
}

function getClassLevelNumber(classLevel: string) {
  const number = Number(classLevel.match(/\d+/)?.[0]);
  return Number.isFinite(number) ? number : Number.MAX_SAFE_INTEGER;
}

function PageMessage({
  message,
  isError = false,
}: {
  message: string;
  isError?: boolean;
}) {
  const { t } = useLanguage();

  return (
    <p
      role={isError ? "alert" : "status"}
      className={`rounded-2xl border px-5 py-4 ${
        isError
          ? "border-rose-300/20 bg-rose-300/5 text-rose-200"
          : "border-white/10 bg-white/[0.04] text-slate-300"
      }`}
    >
      {t(message)}
    </p>
  );
}

function PageTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  const { t } = useLanguage();

  return (
    <div className="mb-9">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">
        {t(eyebrow)}
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
        {t(title)}
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-slate-300">{t(description)}</p>
    </div>
  );
}

function CatalogDetailsLoading({ label }: { label: string }) {
  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      <div aria-busy="true">
        <div
          aria-hidden="true"
          className="mb-5 h-9 w-36 animate-pulse rounded-full border border-[#1c579b] bg-[#0b2244]/80"
        />
        <section className="relative isolate overflow-hidden rounded-3xl border border-[#16396d] bg-[#030b1b] p-5 shadow-[0_16px_48px_rgba(0,0,0,0.25)] sm:p-8 lg:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_10%,rgba(16,87,190,0.22),transparent_42%)]"
          />
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-4">
              <div className="flex gap-2">
                <span className="h-7 w-28 animate-pulse rounded-full bg-emerald-400/10" />
                <span className="h-7 w-24 animate-pulse rounded-full bg-sky-300/10" />
              </div>
              <span className="block h-10 w-3/4 max-w-lg animate-pulse rounded-lg bg-white/10" />
              <span className="block h-4 w-44 animate-pulse rounded-full bg-sky-300/15" />
            </div>
            <div className="space-y-5 rounded-2xl border border-[#24549a] bg-gradient-to-b from-[#0c2348]/90 to-[#07152d]/90 p-6">
              <span className="block h-3 w-24 animate-pulse rounded-full bg-sky-300/20" />
              <span className="block h-10 w-48 animate-pulse rounded-lg bg-white/10" />
              <span className="block h-12 w-full animate-pulse rounded-full bg-blue-500/30" />
            </div>
          </div>
          <div
            role="status"
            aria-label={label}
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-sky-300/20 bg-[#07152d]/80 sm:right-7 sm:top-7"
          >
            <LoaderCircle
              aria-hidden="true"
              className="h-5 w-5 animate-spin text-sky-300"
            />
          </div>
        </section>
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          {[0, 1].map((item) => (
            <div
              key={item}
              aria-hidden="true"
              className="space-y-4 rounded-2xl border border-[#183c72] bg-[#061126]/90 p-5 sm:p-6"
            >
              <span className="block h-5 w-40 animate-pulse rounded bg-white/10" />
              <span className="block h-12 animate-pulse rounded-xl bg-white/[0.04]" />
              <span className="block h-12 animate-pulse rounded-xl bg-white/[0.04]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BatchDetailsLoading() {
  return <CatalogDetailsLoading label="Loading batch details" />;
}

export function CourseDetailsLoading() {
  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      <div aria-busy="true">
        <section className="relative isolate overflow-hidden rounded-3xl border border-[#16396d] bg-[#030b1b] p-6 shadow-[0_16px_48px_rgba(0,0,0,0.25)] sm:p-9 lg:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_10%,rgba(16,87,190,0.28),transparent_42%),radial-gradient(circle_at_0%_100%,rgba(20,83,187,0.16),transparent_30%)]"
          />
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
            <div className="space-y-4">
              <span className="block h-7 w-32 animate-pulse rounded-full border border-[#1c579b] bg-[#0b2244]/80" />
              <span className="block h-4 w-20 animate-pulse rounded-full bg-cyan-200/20" />
              <span className="block h-10 w-4/5 max-w-2xl animate-pulse rounded-lg bg-white/10 sm:h-12" />
              <div className="max-w-2xl space-y-2 pt-1">
                <span className="block h-3 w-full animate-pulse rounded-full bg-white/[0.07]" />
                <span className="block h-3 w-5/6 animate-pulse rounded-full bg-white/[0.07]" />
              </div>
            </div>
            <div className="relative flex min-h-[220px] w-full max-w-[260px] flex-col items-center justify-center justify-self-center overflow-hidden rounded-2xl border border-[#24549a] bg-gradient-to-b from-[#0c2348]/90 to-[#07152d]/90 px-5 py-7 text-center shadow-[0_12px_36px_rgba(0,0,0,0.24)]">
              <span className="h-10 w-10 animate-pulse rounded-full bg-sky-300/15" />
              <span className="mt-4 h-5 w-28 animate-pulse rounded bg-white/10" />
              <span className="mt-2 h-3 w-32 animate-pulse rounded-full bg-white/[0.07]" />
              <span className="mt-6 h-px w-full bg-white/10" />
              <span className="mt-4 h-7 w-12 animate-pulse rounded bg-white/10" />
            </div>
          </div>
          <div
            role="status"
            aria-label="Loading course details"
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-sky-300/20 bg-[#07152d]/80 sm:right-7 sm:top-7"
          >
            <LoaderCircle
              aria-hidden="true"
              className="h-5 w-5 animate-spin text-sky-300"
            />
          </div>
        </section>

        <section className="mt-10 sm:mt-12">
          <div className="mb-5 space-y-2">
            <span className="block h-3 w-24 animate-pulse rounded-full bg-cyan-300/20" />
            <span className="block h-8 w-56 animate-pulse rounded-lg bg-white/10" />
          </div>
          <div className="mb-6 max-w-2xl space-y-2">
            <span className="block h-3 w-full animate-pulse rounded-full bg-white/[0.07]" />
            <span className="block h-3 w-2/3 animate-pulse rounded-full bg-white/[0.07]" />
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <article
                key={item}
                aria-hidden="true"
                className="space-y-4 rounded-2xl border border-[#183c72] bg-gradient-to-br from-[#0a1934] to-[#061126] p-5 shadow-[0_8px_24px_rgba(0,0,0,0.22)] sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="h-6 w-24 animate-pulse rounded-full bg-emerald-400/10" />
                  <span className="h-4 w-16 animate-pulse rounded-full bg-sky-300/10" />
                </div>
                <span className="block h-6 w-3/4 animate-pulse rounded bg-white/10" />
                <div className="border-t border-white/10 pt-4">
                  <span className="block h-3 w-20 animate-pulse rounded-full bg-white/[0.07]" />
                  <span className="mt-2 block h-8 w-32 animate-pulse rounded bg-white/10" />
                </div>
                <span className="block h-10 w-full animate-pulse rounded-full bg-blue-500/25" />
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function BatchCard({
  batch,
  courseClassLevel,
}: {
  batch: PublicBatch;
  courseClassLevel?: string;
}) {
  const { language, t } = useLanguage();
  const classLevel = batch.course?.classLevel ?? courseClassLevel;

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-[#183c72] bg-gradient-to-br from-[#0a1934] to-[#061126] p-5 shadow-[0_8px_24px_rgba(0,0,0,0.22)] transition-colors hover:border-[#347de3] sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-blue-500/10 blur-3xl transition-colors group-hover:bg-blue-400/20"
      />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {t("Admissions open")}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-200">
            <GraduationCap aria-hidden="true" className="h-4 w-4" />
            {classLevel ? formatClassLevel(classLevel, language) : t("Math course")}
          </span>
        </div>

        <h3 className="mt-5 text-xl font-bold tracking-tight text-white">
          {batch.title}
        </h3>
        {batch.course && (
          <p className="mt-1 text-sm text-slate-400">{batch.course.title}</p>
        )}

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/10 pt-4">
          <div>
            <p className="text-xs text-slate-400">{t("Monthly Fee")}</p>
            <p className="mt-1 text-2xl font-extrabold text-white">
              ৳{formatNumber(Number(batch.monthlyFee), language)}
              <span className="ml-1 text-xs font-normal text-slate-400">
                {t("/ month")}
              </span>
            </p>
          </div>
          <Link
            href={`/checkout/${encodeURIComponent(batch.id)}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#2879ec] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#4690f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            {t("Enroll Now")}
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
        </div>
        <Link
          href={`/batches/${encodeURIComponent(batch.id)}`}
          className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-300 transition-colors hover:text-white"
        >
          {t("Batch details")}
          <ArrowRight aria-hidden="true" className="h-3 w-3" />
        </Link>
      </div>
    </article>
  );
}

export function CoursesCatalog({
  initialClassLevel = "",
}: {
  initialClassLevel?: string;
}) {
  const [courses, setCourses] = useState<PublicCourse[]>([]);
  const classLevel = initialClassLevel;
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getPublicCourses(classLevel || undefined, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setCourses(result);
          setStatus("ready");
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setErrorMessage(
            error instanceof Error ? error.message : "Could not load courses.",
          );
          setStatus("error");
        }
      });
    return () => controller.abort();
  }, [classLevel]);

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pt-10 pb-4 sm:px-10 sm:pt-12 sm:pb-6">
      {status === "loading" ? (
        <CourseClassesSection courses={[]} isLoading />
      ) : status === "ready" && courses.length > 0 ? (
        <CourseClassesSection courses={courses} />
      ) : (
        <PageTitle
          eyebrow="Learn at your pace"
          title="Browse courses"
          description="Find a math course for your class and explore the batches currently accepting students."
        />
      )}
      {status === "error" && <PageMessage message={errorMessage} isError />}
      {status === "ready" && courses.length === 0 && (
        <PageMessage message="No published courses are available right now. Please check back soon." />
      )}
    </main>
  );
}

export function CourseDetails({ slug }: { slug: string }) {
  const { language, t } = useLanguage();
  const [course, setCourse] = useState<PublicCourse | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getPublicCourse(slug, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setCourse(result);
          setStatus("ready");
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setErrorMessage(
            error instanceof Error ? error.message : "Could not load this course.",
          );
          setStatus("error");
        }
      });
    return () => controller.abort();
  }, [slug]);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      {status === "loading" && <CourseDetailsLoading />}
      {status === "error" && <PageMessage message={errorMessage} isError />}
      {status === "ready" && course && (
        <>
          <section className="relative isolate overflow-hidden rounded-3xl border border-[#16396d] bg-[#030b1b] p-6 shadow-[0_16px_48px_rgba(0,0,0,0.25)] sm:p-9 lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_10%,rgba(16,87,190,0.28),transparent_42%),radial-gradient(circle_at_0%_100%,rgba(20,83,187,0.16),transparent_30%)]"
            />
            <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
              <div>
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 rounded-full border border-[#1c579b] bg-[#0b2244]/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-sky-300 transition-colors hover:bg-[#12315b]"
                >
                  <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                  {t("Our Courses")}
                </Link>
                <p className="mt-6 text-sm font-semibold text-cyan-200">
                  {formatClassLevel(course.classLevel, language)}
                </p>
                <h1 className="mt-2 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {course.title}
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                  {course.description ||
                    t("Explore course information and currently open batches.")}
                </p>
              </div>

              <div className="relative mx-auto flex w-full max-w-[260px] flex-col items-center overflow-hidden rounded-2xl border border-[#24549a] bg-gradient-to-b from-[#0c2348]/90 to-[#07152d]/90 px-5 py-7 text-center shadow-[0_12px_36px_rgba(0,0,0,0.24)]">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-8 top-0 h-20 rounded-full bg-blue-500/20 blur-2xl"
                />
                <GraduationCap
                  aria-hidden="true"
                  className="relative h-10 w-10 text-sky-300"
                />
                <p className="relative mt-3 text-lg font-bold text-white">
                  {formatClassLevel(course.classLevel, language)}
                </p>
                <p className="relative mt-1 text-xs text-slate-400">
                  {t("Mathematics Program")}
                </p>
                <div className="relative mt-5 w-full border-t border-white/10 pt-4">
                  <p className="text-2xl font-extrabold text-white">
                    {(course.batches?.length ?? 0).toLocaleString(
                      language === "bn" ? "bn-BD" : "en-BD",
                    )}
                  </p>
                  <p className="mt-1 text-xs text-slate-300">{t("Open Batches")}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-10 sm:mt-12" aria-labelledby="available-batches-title">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                {course.batches?.length ? (
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-300">
                    {t("Admissions open")}
                  </p>
                ) : null}
                <h2
                  id="available-batches-title"
                  className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                >
                  {t("Available batches")}
                </h2>
              </div>
            </div>
            {course.batches?.length ? (
              <>
                <p className="mb-6 max-w-2xl text-sm leading-6 text-slate-400">
                  {t("Compare batches, check monthly fees, and choose a class that fits your schedule.")}
                </p>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {course.batches.map((batch) => (
                    <BatchCard
                      key={batch.id}
                      batch={batch}
                      courseClassLevel={course.classLevel}
                    />
                  ))}
                </div>
              </>
            ) : (
              <PageMessage message="There are no open batches for this course at the moment." />
            )}
          </section>
        </>
      )}
    </main>
  );
}

export function BatchesCatalog() {
  const [batches, setBatches] = useState<PublicBatch[]>([]);
  const [selectedClassLevel, setSelectedClassLevel] = useState("CLASS_6");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getPublicBatches(undefined, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setBatches(result);
          const firstAvailableClass = result
            .map((batch) => batch.course?.classLevel)
            .filter((classLevel): classLevel is string => Boolean(classLevel))
            .sort(
              (first, second) =>
                getClassLevelNumber(first) - getClassLevelNumber(second),
            )[0];
          if (firstAvailableClass) {
            setSelectedClassLevel(firstAvailableClass);
          }
          setStatus("ready");
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setErrorMessage(
            error instanceof Error ? error.message : "Could not load batches.",
          );
          setStatus("error");
        }
      });
    return () => controller.abort();
  }, []);

  return (
    <main className="w-full pt-5 pb-2 sm:pt-7">
      <BatchesSection
        batches={batches}
        selectedClassLevel={selectedClassLevel}
        onSelectClassLevel={setSelectedClassLevel}
        isLoading={status === "loading"}
        hasError={status === "error"}
      />
      {status === "error" && (
        <div className="mx-auto max-w-[1180px] px-4 pt-3 sm:px-6 lg:px-8">
          <PageMessage message={errorMessage} isError />
        </div>
      )}
    </main>
  );
}

export function BatchDetails({ id }: { id: string }) {
  const { language, t } = useLanguage();
  const [batch, setBatch] = useState<PublicBatch | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getPublicBatch(id, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setBatch(result);
          setStatus("ready");
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setErrorMessage(
            error instanceof Error ? error.message : "Could not load batch details.",
          );
          setStatus("error");
        }
      });
    return () => controller.abort();
  }, [id]);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      {status === "loading" && (
        <BatchDetailsLoading />
      )}
      {status === "error" && <PageMessage message={errorMessage} isError />}
      {status === "ready" && batch && (
        <>
          <Link
            href="/batches"
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#1c579b] bg-[#0b2244]/80 px-3.5 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-[#12315b]"
          >
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 rotate-180" />
            {t("Browse batches")}
          </Link>

          <article className="relative isolate overflow-hidden rounded-3xl border border-[#16396d] bg-[#030b1b] p-5 shadow-[0_16px_48px_rgba(0,0,0,0.25)] sm:p-8 lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_10%,rgba(16,87,190,0.26),transparent_42%),radial-gradient(circle_at_0%_100%,rgba(20,83,187,0.16),transparent_30%)]"
            />
            <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-300">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {t("Admissions open")}
                  </span>
                  {batch.course?.classLevel && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1c579b] bg-[#0b2244] px-3 py-1.5 text-[10px] font-semibold text-sky-200">
                      <GraduationCap aria-hidden="true" className="h-3.5 w-3.5" />
                      {formatClassLevel(batch.course.classLevel, language)}
                    </span>
                  )}
                </div>
                <h1 className="mt-5 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {batch.title}
                </h1>
                {batch.course && (
                  <Link
                    href={`/courses/${encodeURIComponent(batch.course.slug)}`}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky-200 transition-colors hover:text-white"
                  >
                    <BookOpen aria-hidden="true" className="h-4 w-4" />
                    {batch.course.title}
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              <aside className="rounded-2xl border border-[#24549a] bg-gradient-to-b from-[#0c2348]/90 to-[#07152d]/90 p-5 shadow-[0_12px_36px_rgba(0,0,0,0.24)] sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-200">
                  {t("Monthly Fee")}
                </p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  ৳{formatNumber(Number(batch.monthlyFee), language)}
                  <span className="ml-1.5 text-sm font-medium text-slate-400">
                    {t("/ month")}
                  </span>
                </p>
                <div className="mt-5 border-t border-white/10 pt-5">
                  <Link
                    href={`/checkout/${encodeURIComponent(batch.id)}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2879ec] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#4690f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                  >
                    {t("Register for this batch")}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  <p className="mt-3 text-center text-[11px] leading-5 text-slate-400">
                    {t("Review the schedule and fee before enrolling.")}
                  </p>
                </div>
              </aside>
            </div>
          </article>

          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
            <section className="rounded-2xl border border-[#183c72] bg-gradient-to-br from-[#0a1934] to-[#061126] p-5 sm:p-6">
              <h2 className="text-lg font-bold text-white">{t("Batch information")}</h2>
              <dl className="mt-4 divide-y divide-white/10">
                <div className="flex items-start gap-3 py-4">
                  <CalendarDays aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                  <div>
                    <dt className="text-xs text-slate-400">{t("Starts")}</dt>
                    <dd className="mt-1 text-sm font-semibold text-white">
                      {batch.startDate
                        ? new Date(batch.startDate).toLocaleDateString(
                            language === "bn" ? "bn-BD" : "en-BD",
                          )
                        : t("Contact us for the next start date")}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3 py-4">
                  <Users aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                  <div>
                    <dt className="text-xs text-slate-400">{t("Batch capacity")}</dt>
                    <dd className="mt-1 text-sm font-semibold text-white">
                      {batch.capacity === null
                        ? t("Open enrollment")
                        : formatNumber(batch.capacity, language)}
                    </dd>
                  </div>
                </div>
              </dl>
            </section>

            <section className="rounded-2xl border border-[#183c72] bg-[#061126]/90 p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Clock3 aria-hidden="true" className="h-5 w-5 text-sky-300" />
                <h2 className="text-lg font-bold text-white">{t("Class schedule")}</h2>
              </div>
              {batch.schedules && batch.schedules.length > 0 ? (
                <ul className="mt-4 divide-y divide-white/10">
                  {batch.schedules.map((schedule) => (
                    <li
                      key={schedule.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                    >
                      <span className="font-semibold text-slate-200">
                        {t(
                          schedule.dayOfWeek.charAt(0) +
                            schedule.dayOfWeek.slice(1).toLowerCase(),
                        )}
                      </span>
                      <span className="text-slate-300">
                        {formatScheduleTime(schedule.startTime, language)} –{" "}
                        {formatScheduleTime(schedule.endTime, language)}
                        <span className="ml-1 text-xs text-slate-500">
                          ({schedule.timezone})
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-slate-400">
                  {t("Schedule to be announced")}
                </p>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
}

export function PricingInformation() {
  const { t } = useLanguage();
  const [batches, setBatches] = useState<PublicBatch[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getPublicBatches(undefined, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setBatches(result);
          setStatus("ready");
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setErrorMessage(
            error instanceof Error ? error.message : "Could not load admission fees.",
          );
          setStatus("error");
        }
      });
    return () => controller.abort();
  }, []);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-14 sm:px-10">
      <PageTitle
        eyebrow="Pricing and admission"
        title="Clear monthly fees"
        description="Choose an open batch and review its monthly fee and start date before registration."
      />
      <section className="mb-8 grid gap-4 md:grid-cols-3">
        {[
          ["1", "Browse an open course or batch"],
          ["2", "Create your student account"],
          ["3", "Complete admission and payment"],
        ].map(([step, description]) => (
          <div key={step} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <span className="text-sm font-bold text-cyan-200">{t("STEP {step}").replace("{step}", step)}</span>
            <p className="mt-2 text-sm text-slate-300">{t(description)}</p>
          </div>
        ))}
      </section>
      {status === "loading" && <PageMessage message="Loading current fees..." />}
      {status === "error" && <PageMessage message={errorMessage} isError />}
      {status === "ready" && batches.length === 0 && (
        <PageMessage message="No batches are currently open for admission. Please check again soon." />
      )}
      {status === "ready" && batches.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {batches.map((batch) => <BatchCard key={batch.id} batch={batch} />)}
        </div>
      )}
    </main>
  );
}
