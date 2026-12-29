"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { CalendarDays, Check, CheckCircle2, Download, FileText, Printer, ReceiptText } from "lucide-react";
import { getMyEnrollments, type Enrollment } from "@/api/enrollment.api";
import { getInvoices, type Invoice } from "@/api/payments.api";
import { useGetMe } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";

type InvoiceEntry = { invoice: Invoice; enrollment: Enrollment };

function invoiceNumber(id: string) {
  return `INV-${id.replaceAll("-", "").slice(0, 12).toUpperCase()}`;
}

function dateLabel(value: string | null | undefined, language: "bn" | "en") {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function monthLabel(value: string, language: "bn" | "en") {
  const date = new Date(`${value.slice(0, 7)}-01T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en", { month: "long", year: "numeric" }).format(date);
}

function amountLabel(value: number | string, currency = "BDT", language: "bn" | "en" = "en") {
  const amount = Number(value);
  return `${currency === "BDT" ? "৳" : `${currency} `}${Number.isFinite(amount) ? amount.toLocaleString(language === "bn" ? "bn-BD" : "en-BD") : "0"}`;
}

function statusClass(status: string) {
  if (status === "PAID") return "bg-emerald-400/15 text-emerald-300";
  if (status === "OVERDUE" || status === "CANCELLED") return "bg-rose-400/15 text-rose-300";
  return "bg-amber-400/15 text-amber-200";
}

export default function InvoicesPage() {
  const { t, language } = useLanguage();
  const [selectedId, setSelectedId] = useState("");
  const [filter, setFilter] = useState("ALL");
  const userQuery = useGetMe();
  const enrollmentsQuery = useQuery({ queryKey: ["my-enrollments"], queryFn: getMyEnrollments, retry: false });
  const enrollments = enrollmentsQuery.data ?? [];
  const invoiceQueries = useQueries({ queries: enrollments.map((enrollment) => ({ queryKey: ["invoices", enrollment.id], queryFn: () => getInvoices(enrollment.id), retry: false })) });
  const invoiceEntries = useMemo(() => invoiceQueries.flatMap((query, index) => (query.data ?? []).map((invoice) => ({ invoice, enrollment: enrollments[index] }))).filter((entry) => entry.enrollment), [invoiceQueries, enrollments]) as InvoiceEntry[];
  const sortedEntries = [...invoiceEntries].sort((a, b) => new Date(b.invoice.billingMonth).getTime() - new Date(a.invoice.billingMonth).getTime());
  const visibleEntries = sortedEntries.filter(({ invoice }) => filter === "ALL" || invoice.status === filter);
  const selected = visibleEntries.find((entry) => entry.invoice.id === selectedId) ?? visibleEntries[0] ?? sortedEntries[0];
  const paidEntries = invoiceEntries.filter(({ invoice }) => invoice.status === "PAID");
  const totalSpent = paidEntries.reduce((total, { invoice }) => total + Number(invoice.amount), 0);
  const busy = enrollmentsQuery.isPending || invoiceQueries.some((query) => query.isPending);
  const loadError = enrollmentsQuery.isError || invoiceQueries.some((query) => query.isError);
  const payment = selected?.invoice.allocations?.find((allocation) => allocation.payment.status === "SUCCESS" || allocation.payment.status === "APPROVED")?.payment;

  function printInvoice() {
    window.print();
  }

  return (
    <main className="mx-auto w-full max-w-[1180px] px-3 py-4 sm:px-6 sm:py-6">
      <style>{`@media print { body * { visibility: hidden !important; } #invoice-print-area, #invoice-print-area * { visibility: visible !important; } #invoice-print-area { position: absolute !important; inset: 0 auto auto 0 !important; width: 100% !important; margin: 0 !important; border: 0 !important; box-shadow: none !important; } }`}</style>
      <header className="relative overflow-hidden rounded-2xl border border-blue-500/50 bg-[radial-gradient(ellipse_at_70%_30%,rgba(29,78,216,.34),transparent_48%),linear-gradient(110deg,#07142e,#06112a_58%,#081b46)] px-5 py-5 sm:px-7">
        <div className="pointer-events-none absolute -right-10 -top-24 size-64 rounded-full border border-blue-400/10 shadow-[0_0_0_22px_rgba(37,99,235,.04),0_0_0_48px_rgba(37,99,235,.035)]" />
        <div className="relative flex items-center gap-4"><span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-blue-300/30 bg-blue-500/15 text-blue-200 sm:size-16"><ReceiptText className="size-8" /></span><div className="flex-1"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-300">{t("Student account")}</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{t("Invoices")}</h1><p className="mt-1 text-xs text-slate-300 sm:text-sm">{t("View and download your payment invoices.")}</p></div><p className="hidden text-right text-lg font-semibold italic leading-6 text-blue-100 sm:block">{t("Your Learning")}<br />{t("Our Priority!")}</p></div>
      </header>

      {busy ? (
        <InvoicePageSkeleton />
      ) : loadError ? (
        <div role="alert" className="mt-3 rounded-xl border border-rose-400/20 bg-rose-500/[.06] p-5 text-sm text-rose-200">{t("Could not load your invoices. Please try again later.")}</div>
      ) : invoiceEntries.length === 0 ? (
        <>
          <section className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SummaryCard icon={<FileText className="size-5" />} label={t("Total Invoices")} value="0" />
            <SummaryCard icon={<CheckCircle2 className="size-6" />} label={t("Paid Invoices")} value="0" green />
            <SummaryCard icon={<CalendarDays className="size-5" />} label={t("Total Spent")} value={amountLabel(0, "BDT", language)} />
          </section>
          <div className="mt-3 rounded-xl border border-dashed border-blue-400/30 bg-[#07152f] px-5 py-12 text-center"><FileText className="mx-auto size-8 text-blue-300" /><p className="mt-3 text-sm font-semibold text-white">{t("No invoices yet")}</p><p className="mt-1 text-xs text-slate-400">{t("Invoices will appear here after you enroll in a batch.")}</p></div>
        </>
      ) : (
        <>
          <section className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SummaryCard icon={<FileText className="size-5" />} label={t("Total Invoices")} value={String(invoiceEntries.length)} />
            <SummaryCard icon={<CheckCircle2 className="size-6" />} label={t("Paid Invoices")} value={String(paidEntries.length)} green />
            <SummaryCard icon={<CalendarDays className="size-5" />} label={t("Total Spent")} value={amountLabel(totalSpent, "BDT", language)} />
          </section>
        <div className="mt-3 grid gap-3 lg:grid-cols-[1.02fr_0.98fr]">
          <section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-400/15 px-4 py-3"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><ReceiptText className="size-4 text-blue-300" />{t("Invoice List")}</h2><label className="relative"><span className="sr-only">{t("Filter invoices")}</span><select value={filter} onChange={(event) => setFilter(event.target.value)} className="h-8 rounded-full border border-blue-400/40 bg-[#091a39] px-3 pr-7 text-[10px] font-semibold text-slate-200 outline-none focus:border-sky-400"><option value="ALL">{t("All Time")}</option><option value="PAID">{t("Paid")}</option><option value="PENDING">{t("Pending")}</option><option value="OVERDUE">{t("Overdue")}</option></select></label></div>
            <div className="max-h-[590px] space-y-2 overflow-y-auto p-2.5">{visibleEntries.length ? visibleEntries.map(({ invoice, enrollment }) => <button key={invoice.id} type="button" onClick={() => setSelectedId(invoice.id)} aria-pressed={selected?.invoice.id === invoice.id} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${selected?.invoice.id === invoice.id ? "border-blue-400/65 bg-blue-500/[.12]" : "border-blue-400/15 bg-[#091a39] hover:border-blue-400/40"}`}><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300"><FileText className="size-5" /></span><span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-bold text-slate-100">{invoiceNumber(invoice.id)}</span><span className="mt-1 block truncate text-[10px] text-slate-400">{monthLabel(invoice.billingMonth, language)} · {enrollment.batch.title}</span></span><span className="flex shrink-0 flex-col items-end gap-1.5"><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${statusClass(invoice.status)}`}>{t(invoice.status)}</span><span className="text-[10px] font-semibold text-slate-200">{amountLabel(invoice.amount, invoice.currency, language)}</span></span></button>) : <p className="px-3 py-8 text-center text-xs text-slate-400">{t("No invoices match this filter.")}</p>}</div>
          </section>

          {selected && <section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]">
            <div className="flex items-center justify-between border-b border-blue-400/15 px-4 py-3 print:hidden"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><Printer className="size-4 text-blue-300" />{t("Invoice Details")}</h2><button type="button" onClick={printInvoice} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-blue-400/35 px-3 text-[10px] font-bold text-slate-200 transition hover:bg-blue-500/10"><Printer className="size-3.5" />{t("Print / Download")}</button></div>
            <div id="invoice-print-area" className="m-2.5 rounded-lg bg-white p-4 text-slate-900 sm:p-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3"><div className="flex items-center gap-2"><span className="flex size-9 items-center justify-center rounded-lg bg-blue-100 text-blue-700"><Check className="size-5" /></span><div><p className="text-base font-black tracking-tight">Math<span className="text-blue-600">Lover</span></p><p className="text-[9px] text-slate-500">{selected.enrollment.batch.course.title}</p></div></div><div className="text-right"><h3 className="text-lg font-extrabold tracking-wide">{t("INVOICE")}</h3><p className="mt-0.5 text-[9px] text-slate-500">{t("Official payment receipt")}</p></div></div>
              <div className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[10px]"><span className="font-bold text-slate-700">{t("Invoice No.")}</span><span className="font-semibold">{invoiceNumber(selected.invoice.id)}</span><span className="font-bold text-slate-700">{t("Date")}</span><span>{dateLabel(selected.invoice.createdAt ?? selected.invoice.paidAt ?? selected.invoice.billingMonth, language)}</span><span className="font-bold text-slate-700">{t("Student")}</span><span>{userQuery.data?.data.user.fullName ?? t("Student")}</span><span className="font-bold text-slate-700">{t("Batch")}</span><span>{selected.enrollment.batch.title}</span></div>
              <div className="mt-4 overflow-hidden rounded border border-slate-200"><div className="flex justify-between bg-[#102450] px-2.5 py-1.5 text-[9px] font-bold text-white"><span>{t("Description")}</span><span>{t("Amount")} ({selected.invoice.currency ?? "BDT"})</span></div><div className="flex justify-between gap-3 px-2.5 py-2 text-[10px]"><span>{t("Monthly Fee")} ({monthLabel(selected.invoice.billingMonth, language)})</span><span className="font-semibold">{amountLabel(selected.invoice.amount, selected.invoice.currency, language)}</span></div><div className="flex justify-between border-t border-blue-200 bg-blue-50 px-2.5 py-2 text-[10px] font-extrabold text-blue-900"><span>{t("Total Amount")}</span><span>{amountLabel(selected.invoice.amount, selected.invoice.currency, language)}</span></div></div>
              <div className={`mt-3 flex items-center gap-2 rounded-md border px-2.5 py-2 ${selected.invoice.status === "PAID" ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-amber-300 bg-amber-50 text-amber-900"}`}><CheckCircle2 className="size-4 shrink-0" /><div className="min-w-0 flex-1"><p className="text-[10px] font-extrabold">{t("Payment Status")}: {t(selected.invoice.status)}</p><p className="text-[9px]">{selected.invoice.status === "PAID" ? t("Your payment has been verified.") : `${t("Due date")}: ${dateLabel(selected.invoice.dueDate, language)}`}</p></div><div className="hidden text-right text-[9px] italic text-slate-500 sm:block">MathLover<br />{t("Authorized Signature")}</div></div>
              {payment?.transactionId && <p className="mt-2 text-[9px] text-slate-500">{t("Transaction ID")}: <span className="font-mono font-semibold text-slate-700">{payment.transactionId}</span></p>}
            </div>
            <button type="button" onClick={printInvoice} className="mx-2.5 mb-2.5 flex h-9 w-[calc(100%-1.25rem)] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 text-[11px] font-bold text-white transition hover:brightness-110 print:hidden"><Download className="size-3.5" />{t("Download Invoice")}</button>
          </section>}
        </div>
        </>
      )}
    </main>
  );
}

function SummaryCard({ icon, label, value, green = false }: { icon: ReactNode; label: string; value: string; green?: boolean }) {
  return <article className="flex min-h-[76px] items-center gap-3 rounded-xl border border-blue-500/40 bg-[#07152f] px-4 py-3"><span className={`flex size-10 items-center justify-center rounded-xl ${green ? "bg-emerald-500/15 text-emerald-300" : "bg-blue-500/15 text-blue-300"}`}>{icon}</span><div><p className="text-[10px] text-slate-400">{label}</p><p className="text-xl font-extrabold leading-6 text-white">{value}</p></div></article>;
}

function InvoicePageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading invoices" className="mt-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {["Total Invoices", "Paid Invoices", "Total Spent"].map((label, index) => (
          <div key={label} className="flex min-h-[76px] items-center gap-3 rounded-xl border border-blue-500/40 bg-[#07152f] px-4 py-3">
            <span className={`size-10 shrink-0 animate-pulse rounded-xl ${index === 1 ? "bg-emerald-400/15" : "bg-blue-400/15"}`} />
            <span className="flex-1"><span className="block h-2.5 w-20 animate-pulse rounded bg-slate-400/20" /><span className="mt-2 block h-5 w-12 animate-pulse rounded bg-white/10" /></span>
          </div>
        ))}
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-[1.02fr_0.98fr]">
        <section aria-hidden="true" className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]">
          <div className="flex h-[49px] items-center justify-between border-b border-blue-400/15 px-4"><span className="h-4 w-24 animate-pulse rounded bg-white/10" /><span className="h-7 w-20 animate-pulse rounded-full bg-blue-400/10" /></div>
          <div className="space-y-2 p-2.5">{[0, 1, 2, 3].map((row) => <div key={row} className="flex min-h-[62px] items-center gap-3 rounded-xl border border-blue-400/15 bg-[#091a39] p-3"><span className="size-9 animate-pulse rounded-lg bg-blue-400/15" /><span className="flex-1"><span className="block h-3 w-36 max-w-[80%] animate-pulse rounded bg-white/10" /><span className="mt-2 block h-2.5 w-48 max-w-full animate-pulse rounded bg-slate-400/10" /></span><span className="flex flex-col items-end gap-2"><span className="h-4 w-12 animate-pulse rounded-full bg-emerald-400/10" /><span className="h-2.5 w-10 animate-pulse rounded bg-white/10" /></span></div>)}</div>
        </section>
        <section aria-hidden="true" className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]">
          <div className="flex h-[49px] items-center justify-between border-b border-blue-400/15 px-4"><span className="h-4 w-28 animate-pulse rounded bg-white/10" /><span className="h-8 w-24 animate-pulse rounded-full bg-blue-400/10" /></div>
          <div className="m-2.5 rounded-lg bg-white p-4 sm:p-5"><div className="flex justify-between border-b border-slate-200 pb-3"><span className="h-9 w-28 animate-pulse rounded bg-blue-100" /><span className="h-7 w-20 animate-pulse rounded bg-slate-200" /></div><div className="mt-4 space-y-2">{[0, 1, 2, 3].map((row) => <div key={row} className="flex justify-between gap-5"><span className="h-2.5 w-16 animate-pulse rounded bg-slate-200" /><span className="h-2.5 w-32 animate-pulse rounded bg-slate-200" /></div>)}</div><div className="mt-5 h-12 animate-pulse rounded border border-slate-200 bg-slate-100" /><div className="mt-3 h-10 animate-pulse rounded bg-emerald-50" /></div><div className="mx-2.5 mb-2.5 h-9 animate-pulse rounded-lg bg-blue-400/15" />
        </section>
      </div>
    </div>
  );
}
