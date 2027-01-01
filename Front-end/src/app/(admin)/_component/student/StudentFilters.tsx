"use client";

import { Search } from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

export default function StudentFilters({ search, onSearch, batch, onBatch, classLevel, onClassLevel, status, onStatus, batches, classes }: {
  search: string; onSearch: (value: string) => void;
  batch: string; onBatch: (value: string) => void;
  classLevel: string; onClassLevel: (value: string) => void;
  status: string; onStatus: (value: string) => void;
  batches: { id: string; title: string }[]; classes: string[];
}) {
  const { t } = useLanguage();
  const selectStyle = "h-9 min-w-0 rounded-lg border border-blue-400/25 bg-[#07152f] px-2 text-[10px] text-slate-200 outline-none focus:border-sky-400 sm:text-xs";
  return <section className="grid gap-2 sm:grid-cols-[minmax(180px,1fr)_repeat(3,minmax(110px,150px))]">
    <label className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-blue-400/25 bg-[#07152f] px-3 text-slate-400 focus-within:border-sky-400"><Search className="size-3.5 shrink-0" /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder={t("Search students by name, email or ID...")} className="min-w-0 flex-1 bg-transparent text-[10px] text-white outline-none placeholder:text-slate-500 sm:text-xs" /></label>
    <select aria-label={t("Filter by batch")} className={selectStyle} value={batch} onChange={(event) => onBatch(event.target.value)}><option value="">{t("All Batches")}</option>{batches.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
    <select aria-label={t("Filter by class")} className={selectStyle} value={classLevel} onChange={(event) => onClassLevel(event.target.value)}><option value="">{t("All Classes")}</option>{classes.map((item) => <option key={item} value={item}>{item}</option>)}</select>
    <select aria-label={t("Filter by status")} className={selectStyle} value={status} onChange={(event) => onStatus(event.target.value)}><option value="">{t("All Status")}</option><option value="ACTIVE">{t("Active")}</option><option value="INACTIVE">{t("Inactive")}</option><option value="PENDING">{t("Pending")}</option><option value="SUSPENDED">{t("Suspended")}</option><option value="COMPLETED">{t("Completed")}</option><option value="DELETED">{t("Deleted")}</option></select>
  </section>;
}
