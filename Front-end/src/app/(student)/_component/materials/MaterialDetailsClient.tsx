"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  File,
  FileImage,
  FileText,
  Link2,
} from "lucide-react";
import { getMaterial, type MaterialFileType } from "@/api/materials.api";
import { useLanguage } from "@/providers/language.provider";

function formatDate(value: string, language: "bn" | "en") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function TypeIcon({ type }: { type: MaterialFileType }) {
  if (type === "IMAGE") return <FileImage aria-hidden="true" className="size-5" />;
  if (type === "LINK") return <Link2 aria-hidden="true" className="size-5" />;
  if (type === "OTHER") return <File aria-hidden="true" className="size-5" />;
  return <FileText aria-hidden="true" className="size-5" />;
}

function typeLabel(type: MaterialFileType) {
  if (type === "IMAGE") return "Images";
  if (type === "LINK") return "Links";
  if (type === "OTHER") return "Other";
  return "PDF";
}

function pdfViewerUrl(fileUrl: string) {
  return `${fileUrl}${fileUrl.includes("#") ? "&" : "#"}toolbar=0&navpanes=0`;
}

export default function MaterialDetailsClient({ materialId }: { materialId: string }) {
  const { t, language } = useLanguage();
  const materialQuery = useQuery({
    queryKey: ["material", materialId],
    queryFn: () => getMaterial(materialId),
    retry: false,
  });
  const material = materialQuery.data;

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 sm:py-7">
      <Link
        href="/dashboard/materials"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 transition hover:text-cyan-200"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t("Back to Materials")}
      </Link>

      {materialQuery.isPending ? (
        <MaterialDetailsSkeleton />
      ) : materialQuery.isError || !material ? (
        <section className="mt-4 rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] px-5 py-12 text-center">
          <FileText aria-hidden="true" className="mx-auto size-9 text-rose-300" />
          <p className="mt-3 font-semibold text-rose-200">{t("Material is unavailable")}</p>
          <p className="mt-1 text-xs text-rose-200/70">{t("You may not have access to this material anymore.")}</p>
        </section>
      ) : (
        <>
          <header className="mt-4 rounded-2xl border border-blue-400/20 bg-[#0B1730] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-cyan-300">
                  <TypeIcon type={material.fileType} />
                  <span>{t(typeLabel(material.fileType))}</span>
                  <span className="text-slate-600">·</span>
                  <span>{t(material.batch.course.classLevel)}</span>
                  <span className="text-slate-600">·</span>
                  <span>{material.batch.title}</span>
                </div>
                <h1 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">{material.title}</h1>
                {material.chapter?.title && (
                  <p className="mt-1 text-xs text-slate-400">{t("Chapter or topic")}: {material.chapter.title}</p>
                )}
                <p className="mt-1 text-[11px] text-slate-500">{t("Published")}: {formatDate(material.createdAt, language)}</p>
              </div>
              {material.fileType !== "LINK" && material.isPublished && (
                <a
                  href={material.fileUrl}
                  download
                  className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-blue-300/20 bg-blue-500/10 px-3 text-xs font-semibold text-blue-200 transition hover:bg-blue-500/20"
                >
                  <Download aria-hidden="true" className="size-4" />
                  {t("Download")}
                </a>
              )}
            </div>
            {material.description && (
              <p className="mt-4 max-w-4xl whitespace-pre-wrap border-t border-white/[0.07] pt-3 text-sm leading-6 text-slate-300">
                {material.description}
              </p>
            )}
          </header>

          {material.fileType === "PDF" ? (
            <section aria-label={t("PDF Preview")} className="mt-3 overflow-hidden rounded-2xl border border-blue-400/20 bg-[#07101f]">
              <iframe
                src={pdfViewerUrl(material.fileUrl)}
                title={material.title}
                className="h-[72vh] min-h-[480px] w-full bg-white"
              />
            </section>
          ) : material.fileType === "IMAGE" ? (
            <section className="mt-3 flex min-h-[50vh] items-center justify-center overflow-hidden rounded-2xl border border-blue-400/20 bg-[#07101f] p-4">
              {/* The image URL is supplied by the published material record. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={material.fileUrl} alt={material.title} className="max-h-[72vh] max-w-full rounded-lg object-contain" />
            </section>
          ) : material.fileType === "LINK" ? (
            <section className="mt-3 flex min-h-64 flex-col items-center justify-center rounded-2xl border border-blue-400/20 bg-[#07101f] p-6 text-center">
              <Link2 aria-hidden="true" className="size-10 text-cyan-300" />
              <p className="mt-3 text-sm text-slate-300">{t("This material opens in a new tab.")}</p>
              <a href={material.fileUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-4 text-xs font-bold text-white">
                {t("Open Material")} <ExternalLink aria-hidden="true" className="size-3.5" />
              </a>
            </section>
          ) : (
            <section className="mt-3 flex min-h-64 flex-col items-center justify-center rounded-2xl border border-blue-400/20 bg-[#07101f] p-6 text-center">
              <File aria-hidden="true" className="size-10 text-blue-300" />
              <p className="mt-3 text-sm text-slate-300">{t("Preview is not available for this file type.")}</p>
              <a href={material.fileUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-4 text-xs font-bold text-white">
                {t("Open Material")} <ExternalLink aria-hidden="true" className="size-3.5" />
              </a>
            </section>
          )}
        </>
      )}
    </main>
  );
}

function MaterialDetailsSkeleton() {
  return <div aria-busy="true" aria-label="Loading material" className="mt-4 space-y-4"><header className="rounded-2xl border border-blue-400/20 bg-[#0B1730] p-4 sm:p-5"><span className="block h-3 w-48 max-w-full animate-pulse rounded bg-cyan-300/10" /><span className="mt-3 block h-6 w-2/3 animate-pulse rounded bg-white/10" /><span className="mt-2 block h-3 w-40 animate-pulse rounded bg-slate-300/10" /></header><section className="overflow-hidden rounded-2xl border border-[#1E3A8A]/45 bg-[#0B1730]"><div className="flex items-center justify-between border-b border-white/[.06] px-4 py-3"><span className="h-4 w-28 animate-pulse rounded bg-white/10" /><span className="h-8 w-24 animate-pulse rounded-lg bg-blue-400/10" /></div><div className="min-h-[55vh] animate-pulse bg-[radial-gradient(circle_at_50%_35%,rgba(37,99,235,.12),transparent_40%),linear-gradient(135deg,rgba(7,21,47,.6),rgba(11,23,48,.95))]" /></section></div>;
}
