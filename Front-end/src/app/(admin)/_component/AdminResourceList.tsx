"use client";

import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useLanguage } from "@/providers/language.provider";

export default function AdminResourceList<T>({ title, queryKey, queryFn, renderRow, emptyMessage }: {
  title: string;
  queryKey: string;
  queryFn: () => Promise<T[]>;
  renderRow: (item: T) => ReactNode;
  emptyMessage: string;
}) {
  const { t } = useLanguage();
  const { data = [], isPending, isError } = useQuery({ queryKey: ["admin", queryKey], queryFn });
  return <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
    <div className="mb-5"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-300">{t("Admin workspace")}</p><h1 className="mt-1 text-2xl font-extrabold text-white">{t(title)}</h1></div>
    <div className="overflow-hidden rounded-xl border border-blue-500/30 bg-[#061229]">
      {isPending ? <p className="p-5 text-sm text-slate-400">{t("Loading...")}</p> : isError ? <p role="alert" className="p-5 text-sm text-rose-300">{t("Could not load data. Please refresh and try again.")}</p> : data.length ? <ul className="divide-y divide-white/[.06]">{data.map((item, index) => <li key={index} className="px-4 py-3">{renderRow(item)}</li>)}</ul> : <p className="p-5 text-sm text-slate-400">{t(emptyMessage)}</p>}
    </div>
  </section>;
}
