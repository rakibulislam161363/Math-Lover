"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  GraduationCap,
  Users,
} from "lucide-react";
import batchImage from "@/assets/batch/batch.png";
import { formatClassLevel } from "@/lib/i18n";
import type { PublicBatch } from "@/lib/public-catalog";
import { useLanguage } from "@/providers/language.provider";

const classLevels = ["CLASS_6", "CLASS_7", "CLASS_8", "CLASS_9", "CLASS_10"];

function formatTime(time: string, language: "bn" | "en") {
  const [hours, minutes] = time.split(":").map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return time;

  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString(
    language === "bn" ? "bn-BD" : "en-US",
    { hour: "numeric", minute: "2-digit" },
  );
}

function formatClassSchedule(
  batch: PublicBatch,
  language: "bn" | "en",
  t: (text: string) => string,
) {
  if (!batch.schedules?.length) return t("Schedule to be announced");

  return batch.schedules
    .map(
      ({ startTime, endTime }) =>
        `${formatTime(startTime, language)} – ${formatTime(endTime, language)}`,
    )
    .join(" · ");
}

function BatchCard({
  batch,
  index,
}: {
  batch: PublicBatch;
  index: number;
}) {
  const { language, t } = useLanguage();

  return (
    <article
      className={`flex min-h-[148px] items-center gap-3 rounded-xl border p-3 shadow-[0_8px_24px_rgba(0,0,0,0.2)] sm:gap-4 sm:p-4 ${
        index % 2 === 0
          ? "border-emerald-500/60 bg-[#071b20]/90"
          : "border-[#21477f] bg-[#08162c]/90"
      }`}
    >
      <Image
        src={batchImage}
        alt=""
        aria-hidden="true"
        width={88}
        height={88}
        className="h-14 w-14 shrink-0 object-contain sm:h-[72px] sm:w-[72px]"
      />
      <div className="min-w-0 flex-1">
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-semibold text-emerald-300">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {t("Active")}
        </span>
        <h3 className="mt-1 text-sm font-bold leading-tight text-white sm:text-base">
          {batch.title}
        </h3>
        {batch.course && (
          <p className="mt-0.5 truncate text-[10px] text-slate-400 sm:text-xs">
            {batch.course.title}
          </p>
        )}
        <div className="mt-2 space-y-1 text-[10px] leading-4 text-slate-300 sm:text-xs">
          <p>
            <span className="font-semibold text-slate-200">{t("Class Time")}:</span>{" "}
            {formatClassSchedule(batch, language, t)}
          </p>
          <p>
            <span className="font-semibold text-slate-200">{t("Monthly Fee")}:</span>{" "}
            ৳{Number(batch.monthlyFee).toLocaleString(language === "bn" ? "bn-BD" : "en-BD")}
          </p>
          <p className="inline-flex items-center gap-1 text-slate-400">
            <Users aria-hidden="true" className="h-3 w-3" />
            {Number(batch._count?.enrollments ?? 0).toLocaleString(
              language === "bn" ? "bn-BD" : "en-BD",
            )}{" "}
            {t("Students Enrolled")}
          </p>
        </div>
      </div>
      <Link
        href={`/register?batchId=${encodeURIComponent(batch.id)}`}
        className="inline-flex shrink-0 items-center gap-1 self-end rounded-full bg-blue-600 px-2.5 py-1.5 text-[9px] font-semibold text-white transition-colors hover:bg-blue-500 sm:self-center sm:px-3 sm:text-[10px]"
      >
        {t("Enroll Now")}
        <ArrowRight aria-hidden="true" className="h-3 w-3" />
      </Link>
    </article>
  );
}

export default function BatchesSection({
  batches,
  selectedClassLevel,
  onSelectClassLevel,
  isLoading = false,
  hasError = false,
}: {
  batches: PublicBatch[];
  selectedClassLevel: string;
  onSelectClassLevel: (classLevel: string) => void;
  isLoading?: boolean;
  hasError?: boolean;
}) {
  const { language, t } = useLanguage();
  const selectedBatches = batches.filter(
    (batch) => batch.course?.classLevel === selectedClassLevel,
  );
  const selectedCourseTitle =
    selectedBatches[0]?.course?.title ??
    `${formatClassLevel(selectedClassLevel, language)} ${t("Mathematics")}`;

  return (
    <section
      aria-labelledby="batches-title"
      className="relative isolate overflow-hidden border-y border-[#16396d] bg-[#030b1b] py-7 sm:py-9"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(16,87,190,0.2),transparent_58%),radial-gradient(circle_at_0%_100%,rgba(20,83,187,0.22),transparent_16%),radial-gradient(circle_at_100%_100%,rgba(20,83,187,0.2),transparent_16%)]"
      />
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
        <header className="mb-5 text-center sm:mb-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#1c579b] bg-[#0b2244] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-sky-300">
            <CalendarDays aria-hidden="true" className="h-3.5 w-3.5" />
            {t("Our Batches")}
          </span>
          <h1
            id="batches-title"
            className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl"
          >
            {t("Join an Active")}{" "}
            <span className="bg-gradient-to-r from-[#49a4ff] to-[#1682ff] bg-clip-text text-transparent">
              {t("Batch")}
            </span>
          </h1>
          <p className="mt-1 text-xs text-slate-300 sm:text-sm">
            {t("Select your class and choose a batch to enroll.")}
          </p>
        </header>

        <div className="grid gap-3 md:grid-cols-[170px_minmax(0,1fr)] lg:gap-4">
          <aside className="rounded-xl border border-[#183c72] bg-[#071329]/90 p-3">
            <h2 className="mb-2 flex items-center gap-2 text-xs font-bold text-white">
              <GraduationCap aria-hidden="true" className="h-4 w-4 text-blue-400" />
              {t("Select Class")}
            </h2>
            <div className="grid grid-cols-2 gap-1.5 md:grid-cols-1">
              {classLevels.map((classLevel) => (
                <button
                  key={classLevel}
                  type="button"
                  aria-pressed={selectedClassLevel === classLevel}
                  onClick={() => onSelectClassLevel(classLevel)}
                  className={`rounded-lg px-2.5 py-2 text-left text-[11px] transition-colors ${
                    selectedClassLevel === classLevel
                      ? "bg-blue-600 font-semibold text-white shadow-[0_4px_14px_rgba(37,99,235,0.3)]"
                      : "bg-[#0b1c36] text-slate-300 hover:bg-[#10264a] hover:text-white"
                  }`}
                >
                  {formatClassLevel(classLevel, language)}
                </button>
              ))}
            </div>
          </aside>

          <div className="min-w-0 rounded-xl border border-[#183c72] bg-[#061126]/80 p-3 sm:p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white sm:text-base">
                {selectedCourseTitle}
              </h2>
              {isLoading ? (
                <span className="h-5 w-28 animate-pulse rounded-full bg-slate-700/70" />
              ) : (
                <span className="rounded-full bg-blue-700/60 px-2.5 py-1 text-[9px] font-semibold text-blue-100">
                  {t("{count} Batches Available").replace(
                    "{count}",
                    selectedBatches.length.toLocaleString(
                      language === "bn" ? "bn-BD" : "en-BD",
                    ),
                  )}
                </span>
              )}
            </div>

            {isLoading ? (
              <div className="grid gap-3 lg:grid-cols-2" aria-busy="true">
                <span className="sr-only" role="status">{t("Loading batches...")}</span>
                {Array.from({ length: 2 }, (_, index) => (
                  <div
                    key={index}
                    aria-hidden="true"
                    className="flex min-h-[148px] animate-pulse items-center gap-4 rounded-xl border border-[#183c72]/70 bg-[#08152b]/80 p-4"
                  >
                    <span className="h-16 w-16 shrink-0 rounded-xl bg-slate-700/60" />
                    <span className="flex-1 space-y-2">
                      <span className="block h-3 w-14 rounded-full bg-slate-700/70" />
                      <span className="block h-4 w-3/4 rounded bg-slate-700/70" />
                      <span className="block h-3 w-full rounded bg-slate-800" />
                      <span className="block h-3 w-2/3 rounded bg-slate-800" />
                    </span>
                  </div>
                ))}
              </div>
            ) : hasError ? null : selectedBatches.length > 0 ? (
              <div className="grid gap-3 lg:grid-cols-2">
                {selectedBatches.map((batch, index) => (
                  <BatchCard key={batch.id} batch={batch} index={index} />
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-6 text-center text-sm text-slate-400">
                {t("There are no batches accepting students right now.")}
              </p>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
