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

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-US", {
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
  const { t } = useLanguage();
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
        <div className="mt-4 h-[70vh] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.04]" />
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
                <p className="mt-1 text-[11px] text-slate-500">{t("Published")}: {formatDate(material.createdAt)}</p>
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
