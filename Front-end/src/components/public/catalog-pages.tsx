"use client";

import Link from "next/link";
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

function formatNumber(value: number, language: "bn" | "en") {
  return value.toLocaleString(language === "bn" ? "bn-BD" : "en-BD");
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

function CourseCard({ course }: { course: PublicCourse }) {
  const { language, t } = useLanguage();
  const lowestPrice = course.batches?.length
    ? Math.min(...course.batches.map((batch) => Number(batch.monthlyFee)))
    : null;

  return (
    <article className="rounded-3xl border border-white/10 bg-[#07151c] p-6 transition hover:border-cyan-200/30">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-200">
        {formatClassLevel(course.classLevel, language)}
      </p>
      <h2 className="mt-3 text-xl font-semibold text-white">{course.title}</h2>
      <p className="mt-3 min-h-12 text-sm leading-6 text-slate-400">
        {course.description || t("Explore lessons and available batches for this course.")}
      </p>
      <div className="mt-5 flex items-center justify-between gap-3">
        <span className="text-sm text-slate-300">
          {lowestPrice === null
            ? t("No open batches")
            : t("From ৳{price} / month").replace("{price}", formatNumber(lowestPrice, language))}
        </span>
        <Link
          href={`/courses/${encodeURIComponent(course.slug)}`}
          className="rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-400"
        >
          {t("View course")}
        </Link>
      </div>
    </article>
  );
}

function BatchCard({ batch }: { batch: PublicBatch }) {
  const { language, t } = useLanguage();

  return (
    <article className="rounded-3xl border border-white/10 bg-[#07151c] p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-200">
        {batch.course?.classLevel
          ? formatClassLevel(batch.course.classLevel, language)
          : t("Math course")}
      </p>
      <h2 className="mt-3 text-xl font-semibold text-white">{batch.title}</h2>
      {batch.course && (
        <p className="mt-1 text-sm text-slate-400">{batch.course.title}</p>
      )}
      <p className="mt-5 text-lg font-bold text-white">
        ৳{formatNumber(Number(batch.monthlyFee), language)}
        <span className="text-sm font-normal text-slate-400"> {t("/ month")}</span>
      </p>
      <Link
        href={`/batches/${encodeURIComponent(batch.id)}`}
        className="mt-5 inline-flex rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
      >
        {t("Batch details")}
      </Link>
    </article>
  );
}

export function CoursesCatalog({
  initialClassLevel = "",
}: {
  initialClassLevel?: string;
}) {
  const { language, t } = useLanguage();
  const [courses, setCourses] = useState<PublicCourse[]>([]);
  const [classLevel, setClassLevel] = useState(initialClassLevel);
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
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-14 sm:px-10">
      <PageTitle
        eyebrow="Learn at your pace"
        title="Browse courses"
        description="Find a math course for your class and explore the batches currently accepting students."
      />
      <label className="mb-6 inline-flex items-center gap-3 text-sm text-slate-300">
        {t("Class")}
        <select
          value={classLevel}
          onChange={(event) => {
            setClassLevel(event.target.value);
            setStatus("loading");
            setErrorMessage("");
          }}
          className="rounded-xl border border-white/10 bg-[#07151c] px-4 py-2 text-white"
        >
          <option value="">{t("All classes")}</option>
          {[6, 7, 8, 9, 10].map((level) => (
            <option key={level} value={`CLASS_${level}`}>
              {formatClassLevel(`CLASS_${level}`, language)}
            </option>
          ))}
        </select>
      </label>
      {status === "loading" && <PageMessage message="Loading courses..." />}
      {status === "error" && <PageMessage message={errorMessage} isError />}
      {status === "ready" && courses.length === 0 && (
        <PageMessage message="No published courses are available right now. Please check back soon." />
      )}
      {status === "ready" && courses.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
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
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-14 sm:px-10">
      {status === "loading" && <PageMessage message="Loading course details..." />}
      {status === "error" && <PageMessage message={errorMessage} isError />}
      {status === "ready" && course && (
        <>
          <PageTitle
            eyebrow={formatClassLevel(course.classLevel, language)}
            title={course.title}
            description={course.description || t("Explore course information and currently open batches.")}
          />
          <h2 className="mb-5 text-2xl font-semibold text-white">{t("Available batches")}</h2>
          {course.batches?.length ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {course.batches.map((batch) => <BatchCard key={batch.id} batch={batch} />)}
            </div>
          ) : (
            <PageMessage message="There are no open batches for this course at the moment." />
          )}
        </>
      )}
    </main>
  );
}

export function BatchesCatalog() {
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
            error instanceof Error ? error.message : "Could not load batches.",
          );
          setStatus("error");
        }
      });
    return () => controller.abort();
  }, []);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-14 sm:px-10">
      <PageTitle
        eyebrow="Admissions open"
        title="Browse batches"
        description="Compare active batches, monthly fees, and schedules before you register."
      />
      {status === "loading" && <PageMessage message="Loading batches..." />}
      {status === "error" && <PageMessage message={errorMessage} isError />}
      {status === "ready" && batches.length === 0 && (
        <PageMessage message="There are no batches accepting students right now." />
      )}
      {status === "ready" && batches.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {batches.map((batch) => <BatchCard key={batch.id} batch={batch} />)}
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
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-14 sm:px-10">
      {status === "loading" && <PageMessage message="Loading batch details..." />}
      {status === "error" && <PageMessage message={errorMessage} isError />}
      {status === "ready" && batch && (
        <article className="rounded-3xl border border-white/10 bg-[#07151c] p-7 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-200">
            {batch.course?.classLevel && formatClassLevel(batch.course.classLevel, language)}
          </p>
          <h1 className="mt-3 text-4xl font-bold text-white">{batch.title}</h1>
          {batch.course && (
            <Link
              href={`/courses/${encodeURIComponent(batch.course.slug)}`}
              className="mt-2 inline-block text-cyan-100 hover:underline"
            >
              {batch.course.title}
            </Link>
          )}
          <p className="mt-7 text-3xl font-bold text-white">
            ৳{formatNumber(Number(batch.monthlyFee), language)}
            <span className="text-base font-normal text-slate-400"> {t("/ month")}</span>
          </p>
          <dl className="mt-7 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-slate-400">{t("Starts")}</dt>
              <dd className="mt-1 font-medium text-white">
                {batch.startDate
                  ? new Date(batch.startDate).toLocaleDateString(language === "bn" ? "bn-BD" : "en-BD")
                  : t("Contact us for the next start date")}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-slate-400">{t("Available seats")}</dt>
              <dd className="mt-1 font-medium text-white">
                {batch.capacity ?? t("Open enrollment")}
              </dd>
            </div>
          </dl>
          {batch.schedules && batch.schedules.length > 0 && (
            <section className="mt-8">
              <h2 className="text-lg font-semibold text-white">{t("Class schedule")}</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                {batch.schedules.map((schedule) => (
                  <li key={schedule.id}>
                    {t(schedule.dayOfWeek.charAt(0) + schedule.dayOfWeek.slice(1).toLowerCase())}: {schedule.startTime}–{schedule.endTime} ({schedule.timezone})
                  </li>
                ))}
              </ul>
            </section>
          )}
          <Link
            href={`/register?batchId=${encodeURIComponent(batch.id)}`}
            className="mt-8 inline-flex rounded-full bg-violet-500 px-6 py-3 font-semibold text-white hover:bg-violet-400"
          >
            {t("Register for this batch")}
          </Link>
        </article>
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
