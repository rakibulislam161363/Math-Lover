"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQueries, useQuery } from "@tanstack/react-query";
import {
  Download,
  File,
  FileImage,
  FileText,
  FolderOpen,
  Link2,
  Search,
} from "lucide-react";
import { getMyEnrollments, type Enrollment } from "@/api/enrollment.api";
import {
  getBatchMaterials,
  type MaterialFileType,
  type StudyMaterial,
} from "@/api/materials.api";
import { useLanguage } from "@/providers/language.provider";

type DisplayMaterial = {
  material: StudyMaterial;
  enrollment: Enrollment;
};
type MaterialTypeFilter = "ALL" | MaterialFileType;
const EMPTY_ENROLLMENTS: Enrollment[] = [];
const materialTypeLabels: Record<MaterialFileType, string> = {
  PDF: "PDF",
  IMAGE: "Images",
  LINK: "Links",
  OTHER: "Other",
};

const materialFilters: { id: MaterialTypeFilter; label: string }[] = [
  { id: "ALL", label: "All Files" },
  { id: "PDF", label: "PDF" },
  { id: "IMAGE", label: "Images" },
  { id: "LINK", label: "Links" },
  { id: "OTHER", label: "Other" },
];

function MaterialTypeIcon({ type }: { type: MaterialFileType }) {
  if (type === "IMAGE") return <FileImage aria-hidden="true" className="size-7" />;
  if (type === "LINK") return <Link2 aria-hidden="true" className="size-7" />;
  if (type === "OTHER") return <File aria-hidden="true" className="size-7" />;
  return <FileText aria-hidden="true" className="size-7" />;
}

function formatDate(value: string, language: "bn" | "en") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default function MaterialsClient() {
  const { t, language } = useLanguage();
  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState<MaterialTypeFilter>("ALL");

  const enrollmentsQuery = useQuery({
    queryKey: ["my-enrollments"],
    queryFn: getMyEnrollments,
    retry: false,
  });
  const activeEnrollments = useMemo(
    () =>
      (enrollmentsQuery.data ?? EMPTY_ENROLLMENTS).filter(
        (enrollment) =>
          enrollment.status === "ACTIVE" && enrollment.batch.status === "ACTIVE",
      ),
    [enrollmentsQuery.data],
  );
  const materialQueries = useQueries({
    queries: activeEnrollments.map((enrollment) => ({
      queryKey: ["batch-materials", enrollment.batchId],
      queryFn: () => {
        const now = Date.now();
        const accessExpired =
          !enrollment.materialAccessEnabled ||
          (enrollment.recordedAccessUntil !== null &&
            new Date(enrollment.recordedAccessUntil).getTime() <= now) ||
          (enrollment.batch.endDate !== null &&
            new Date(enrollment.batch.endDate).getTime() <= now);
        return accessExpired ? Promise.resolve([] as StudyMaterial[]) : getBatchMaterials(enrollment.batchId);
      },
      retry: false,
    })),
  });

  const materials = useMemo<DisplayMaterial[]>(
    () =>
      materialQueries.flatMap((query, index) =>
        (query.data ?? []).map((material) => ({
          material,
          enrollment: activeEnrollments[index],
        })),
      ),
    [activeEnrollments, materialQueries],
  );
  const filteredMaterials = materials.filter(({ material, enrollment }) => {
    if (batchFilter !== "all" && enrollment.batchId !== batchFilter) return false;
    if (typeFilter !== "ALL" && material.fileType !== typeFilter) return false;
    const normalizedSearch = search.trim().toLowerCase();
    if (!normalizedSearch) return true;
    return [
      material.title,
      material.description ?? "",
      material.chapter?.title ?? "",
      enrollment.batch.title,
      enrollment.batch.course.title,
    ].some((value) => value.toLowerCase().includes(normalizedSearch));
  });

  const hasMaterialError = materialQueries.some((query) => query.isError);
  const isLoading = enrollmentsQuery.isPending || materialQueries.some((query) => query.isPending);
  const isError = enrollmentsQuery.isError || (hasMaterialError && materials.length === 0);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 sm:py-7">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {t("Study Materials")}
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            {t("Explore notes, worksheets and resources from your enrolled batches.")}
          </p>
        </div>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-500/15 text-blue-300 sm:size-14">
          <FolderOpen aria-hidden="true" className="size-7" />
        </span>
      </header>

      <label className="relative mt-4 block">
        <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("Search materials...")}
          className="h-11 w-full rounded-xl border border-white/[0.06] bg-[#0B1730] pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-400/45"
        />
      </label>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="material-batch-filter">{t("Filter by batch")}</label>
        <select
          id="material-batch-filter"
          value={batchFilter}
          onChange={(event) => setBatchFilter(event.target.value)}
          className="h-9 max-w-full rounded-full border border-blue-400/30 bg-blue-600 px-3 text-[11px] font-bold text-white outline-none focus:ring-2 focus:ring-blue-400/30"
        >
          <option value="all">{t("All Batches")}</option>
          {activeEnrollments.map((enrollment) => (
            <option key={enrollment.batchId} value={enrollment.batchId}>
              {t(enrollment.batch.course.classLevel)} · {enrollment.batch.title}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t("Filter by material type")}>
        {materialFilters.map((filter) => (
          <button
            key={filter.id}
            type="button"
            aria-pressed={typeFilter === filter.id}
            onClick={() => setTypeFilter(filter.id)}
            className={`h-8 rounded-full border px-3 text-[10px] font-semibold transition ${
              typeFilter === filter.id
                ? "border-blue-400/50 bg-blue-500/20 text-blue-200"
                : "border-white/10 bg-[#07101f] text-slate-400 hover:border-blue-400/25 hover:text-slate-200"
            }`}
          >
            {t(filter.label)}
          </button>
        ))}
      </div>

      <div className="mb-3 mt-5 flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-100">{t("All Materials")}</h2>
        <span className="text-xs text-slate-500">{filteredMaterials.length}</span>
      </div>

      {isLoading ? (
        <MaterialsSkeleton />
      ) : isError ? (
        <section className="rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] px-5 py-10 text-center text-sm text-rose-300">
          {t("Could not load study materials.")}
        </section>
      ) : materials.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-blue-400/20 bg-[#0B1730] px-5 py-14 text-center">
          <FolderOpen aria-hidden="true" className="mx-auto size-9 text-blue-300" />
          <p className="mt-3 font-semibold text-slate-200">{t("No study materials available yet")}</p>
        </section>
      ) : filteredMaterials.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-blue-400/20 bg-[#0B1730] px-5 py-12 text-center text-sm text-slate-400">
          {t("No materials match these filters.")}
        </section>
      ) : (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filteredMaterials.map(({ material, enrollment }) => {
            const iconColor =
              material.fileType === "PDF"
                ? "border-rose-400/10 bg-rose-500/15 text-rose-400"
                : material.fileType === "IMAGE"
                  ? "border-cyan-400/10 bg-cyan-500/15 text-cyan-300"
                  : material.fileType === "LINK"
                    ? "border-violet-400/10 bg-violet-500/15 text-violet-300"
                    : "border-blue-400/10 bg-blue-500/15 text-blue-300";
            const courseAndBatch = `${t(enrollment.batch.course.classLevel)} · ${enrollment.batch.title}`;

            return (
              <article key={material.id} className="rounded-2xl border border-blue-400/20 bg-[#0B1730] p-3 shadow-[0_12px_30px_rgba(2,8,23,0.22)] transition hover:border-cyan-400/35">
                <div className={`flex h-14 items-center justify-center rounded-xl border ${iconColor}`}>
                  <MaterialTypeIcon type={material.fileType} />
                </div>
                <p className={`mt-2 text-[10px] font-semibold ${material.fileType === "PDF" ? "text-rose-300" : "text-blue-300"}`}>
                  {t(materialTypeLabels[material.fileType])}
                </p>
                <h3 className="mt-1 line-clamp-1 text-sm font-bold text-slate-100">{material.title}</h3>
                <p className="mt-1 truncate text-[10px] text-slate-400">{enrollment.batch.course.title} · {courseAndBatch}</p>
                {material.chapter?.title && (
                  <p className="mt-1 truncate text-[10px] text-slate-500">
                    {t("Chapter or topic")}: {material.chapter.title}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-2.5">
                  <span className="text-[10px] text-slate-400">{t("Published")}: {formatDate(material.createdAt, language)}</span>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dashboard/materials/${encodeURIComponent(material.id)}`}
                      className="text-[11px] font-semibold text-blue-300 transition hover:text-cyan-200"
                    >
                      {t("View Material")}
                    </Link>
                    {material.fileType !== "LINK" && material.isPublished && (
                      <a
                        href={material.fileUrl}
                        download
                        aria-label={`${t("Download")} ${material.title}`}
                        className="flex size-7 items-center justify-center rounded-lg text-blue-300 transition hover:bg-blue-400/10 hover:text-cyan-200"
                      >
                        <Download aria-hidden="true" className="size-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

function MaterialsSkeleton() {
  return <div aria-busy="true" aria-label="Loading study materials" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((item) => <article key={item} className="rounded-2xl border border-blue-400/20 bg-[#0B1730] p-3"><div className="flex h-14 animate-pulse items-center justify-center rounded-xl border border-blue-400/10 bg-blue-500/10" /><span className="mt-3 block h-2.5 w-12 animate-pulse rounded bg-sky-300/15" /><span className="mt-2 block h-4 w-3/4 animate-pulse rounded bg-white/10" /><span className="mt-2 block h-3 w-1/2 animate-pulse rounded bg-slate-300/10" /><div className="mt-4 flex justify-between border-t border-white/[.06] pt-3"><span className="h-3 w-20 animate-pulse rounded bg-slate-300/10" /><span className="h-8 w-20 animate-pulse rounded-lg bg-blue-400/15" /></div></article>)}</div>;
}
