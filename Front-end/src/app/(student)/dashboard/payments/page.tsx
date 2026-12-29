"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  CircleHelp,
  Copy,
  CreditCard,
  History,
  Layers3,
  ShieldCheck,
} from "lucide-react";
import { getMyEnrollments } from "@/api/enrollment.api";
import {
  getInvoices,
  getMyPayments,
  getPaymentInstructions,
  submitPayment,
  type Invoice,
  type StudentPayment,
} from "@/api/payments.api";
import { useLanguage } from "@/providers/language.provider";

function money(value: number | string, language: "en" | "bn") {
  return `৳${Number(value).toLocaleString(language === "bn" ? "bn-BD" : "en-BD")}`;
}

function dateLabel(value: string | null | undefined, language: "bn" | "en") {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function monthLabel(value: string, language: "bn" | "en") {
  const date = new Date(`${value.slice(0, 7)}-01T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en", { month: "long", year: "numeric" }).format(date);
}

function statusStyle(status: string) {
  if (["SUCCESS", "APPROVED", "PAID"].includes(status)) return "bg-emerald-400/15 text-emerald-300";
  if (status === "REJECTED" || status === "OVERDUE") return "bg-rose-400/15 text-rose-300";
  return "bg-amber-400/15 text-amber-200";
}

export default function StudentPaymentsPage() {
  const { language, t } = useLanguage();
  const queryClient = useQueryClient();
  const [selectedInvoiceId, setSelectedInvoiceId] = useState("");
  const [senderNumber, setSenderNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  const enrollmentsQuery = useQuery({ queryKey: ["my-enrollments"], queryFn: getMyEnrollments, retry: false });
  const enrollments = enrollmentsQuery.data ?? [];
  const invoiceQueries = useQueries({
    queries: enrollments.map((enrollment) => ({
      queryKey: ["invoices", enrollment.id],
      queryFn: () => getInvoices(enrollment.id),
      retry: false,
    })),
  });
  const paymentsQuery = useQuery({ queryKey: ["my-payments"], queryFn: getMyPayments, retry: false });
  const instructionsQuery = useQuery({ queryKey: ["payment-instructions"], queryFn: getPaymentInstructions, retry: false });
  const invoices = useMemo(() => invoiceQueries.flatMap((query) => query.data ?? []), [invoiceQueries]);
  const payments = paymentsQuery.data ?? [];
  const instructions = instructionsQuery.data;
  const pendingInvoices = invoices
    .filter((invoice) => ["PENDING", "PARTIALLY_PAID", "OVERDUE"].includes(invoice.status))
    .sort((a, b) => new Date(a.dueDate ?? a.billingMonth).getTime() - new Date(b.dueDate ?? b.billingMonth).getTime());
  const invoiceId = pendingInvoices.some((invoice) => invoice.id === selectedInvoiceId)
    ? selectedInvoiceId
    : pendingInvoices[0]?.id ?? "";
  const selectedInvoice = pendingInvoices.find((invoice) => invoice.id === invoiceId);
  const invoiceEnrollmentIndex = invoiceQueries.findIndex((query) => (query.data ?? []).some((invoice) => invoice.id === invoiceId));
  const selectedEnrollment = (invoiceEnrollmentIndex >= 0 ? enrollments[invoiceEnrollmentIndex] : undefined)
    ?? enrollments.find((enrollment) => enrollment.status === "ACTIVE")
    ?? enrollments[0];
  const paymentPending = Boolean(selectedInvoice && payments.some((payment) =>
    payment.status === "PENDING" && payment.allocations.some((allocation) => allocation.invoice.id === selectedInvoice.id),
  ));
  const monthlyFee = enrollments.find((enrollment) => enrollment.status === "ACTIVE")?.batch.monthlyFee ?? enrollments[0]?.batch.monthlyFee ?? 0;
  const busy = enrollmentsQuery.isPending || invoiceQueries.some((query) => query.isPending) || paymentsQuery.isPending || instructionsQuery.isPending;

  async function copyNumber() {
    if (!instructions?.praNumber) return;
    try {
      await navigator.clipboard.writeText(instructions.praNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!selectedInvoice) return;
    try {
      await submitPayment({ invoiceId: selectedInvoice.id, senderNumber: senderNumber.trim(), transactionId: transactionId.trim() });
      setSuccess(true);
      await queryClient.invalidateQueries({ queryKey: ["my-payments"] });
      await Promise.all(enrollments.map((enrollment) => queryClient.invalidateQueries({ queryKey: ["invoices", enrollment.id] })));
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : t("Could not submit your payment. Please try again."));
    }
  }

  return (
    <main className="mx-auto w-full max-w-[1180px] px-3 py-4 sm:px-6 sm:py-6">
      <header className="relative overflow-hidden rounded-2xl border border-blue-500/50 bg-[radial-gradient(ellipse_at_70%_30%,rgba(29,78,216,.34),transparent_48%),linear-gradient(110deg,#07142e,#06112a_58%,#081b46)] px-5 py-5 shadow-[0_16px_45px_rgba(0,0,0,.22)] sm:px-7">
        <div className="pointer-events-none absolute -right-10 -top-24 size-64 rounded-full border border-blue-400/10 shadow-[0_0_0_22px_rgba(37,99,235,.04),0_0_0_48px_rgba(37,99,235,.035)]" />
        <div className="relative flex items-center gap-4 sm:gap-5">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-blue-300/30 bg-blue-500/15 text-blue-200 shadow-lg shadow-blue-950/40 sm:size-16"><CreditCard className="size-7 sm:size-8" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-300">{t("Student account")}</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{t("Payments & Billing")}</h1>
            <p className="mt-1 text-xs text-slate-300 sm:text-sm">{t("Manage your monthly payments and transaction history.")}</p>
          </div>
          <div className="hidden h-12 w-px bg-blue-300/20 sm:block" />
          <div className="hidden items-center gap-3 sm:flex"><span className="text-2xl font-black tracking-tight text-pink-300">bKash</span><span className="max-w-24 text-xs font-semibold italic leading-5 text-slate-300">{t("Pay smart. Learn better!")}</span></div>
        </div>
      </header>

      {busy ? <PaymentSummarySkeleton /> : <section className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <article className="flex min-h-[76px] items-center gap-3 rounded-xl border border-blue-500/40 bg-[#07152f] px-4 py-3"><span className="flex size-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300"><CreditCard className="size-5" /></span><div><p className="text-[10px] text-slate-400">{t("Monthly Fee")}</p><p className="text-lg font-extrabold text-white">{money(monthlyFee, language)} <span className="text-[10px] font-medium text-slate-400">/ {t("Month")}</span></p></div></article>
        <article className="flex min-h-[76px] items-center gap-3 rounded-xl border border-blue-500/40 bg-[#07152f] px-4 py-3"><span className="flex size-10 items-center justify-center rounded-xl bg-blue-500/15 text-sky-300"><CalendarDays className="size-5" /></span><div><p className="text-[10px] text-slate-400">{t("Next Due Date")}</p><p className="text-sm font-bold text-white">{selectedInvoice ? dateLabel(selectedInvoice.dueDate ?? selectedInvoice.billingMonth, language) : t("No unpaid invoice")}</p><p className="text-[10px] text-amber-300">{selectedInvoice ? monthLabel(selectedInvoice.billingMonth, language) : t("You are all caught up")}</p></div></article>
        <article className="flex min-h-[76px] items-center gap-3 rounded-xl border border-blue-500/40 bg-[#07152f] px-4 py-3"><span className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300"><ShieldCheck className="size-6" /></span><div><p className="text-[10px] text-slate-400">{t("Payment Status")}</p><p className="text-sm font-bold text-white">{paymentPending ? t("Pending verification") : selectedInvoice ? t(selectedInvoice.status) : t("Up to date")}</p><p className="text-[10px] text-slate-400">{paymentPending ? t("We are reviewing your payment") : t("Your billing overview")}</p></div></article>
      </section>}

      {busy ? <PaymentPageSkeleton /> : (
        <div className="mt-3 grid gap-3 xl:grid-cols-[1.03fr_1fr]">
          <div className="space-y-3">
            <section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]">
              <div className="flex items-center justify-between border-b border-blue-400/15 px-4 py-3"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><Layers3 className="size-4 text-blue-300" />{t("Current Enrollment")}</h2><span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[9px] font-bold text-emerald-300">● {enrollments.find((item) => item.status === "ACTIVE") ? t("Active Enrollment") : t("Enrollment")}</span></div>
              {selectedEnrollment ? <div className="flex gap-3 p-3.5"><div className="flex size-[76px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-400/30 bg-gradient-to-br from-blue-500/30 to-indigo-900/50 text-blue-200">{selectedEnrollment.batch.course.thumbnailUrl ? <img src={selectedEnrollment.batch.course.thumbnailUrl} alt="" className="size-full object-cover" /> : <span className="text-center text-xs font-bold">{t(selectedEnrollment.batch.course.classLevel)}</span>}</div><div className="min-w-0 flex-1"><h3 className="truncate text-sm font-bold text-white">{selectedEnrollment.batch.course.title}</h3><p className="mt-0.5 text-[11px] text-slate-300">{selectedEnrollment.batch.title}</p><p className="mt-1 text-[10px] text-slate-400">{t(selectedEnrollment.batch.course.classLevel)} · {t("Monthly subscription")}</p><div className="mt-2.5 flex items-center gap-2 border-t border-blue-400/15 pt-2 text-[10px] text-slate-300"><CalendarDays className="size-3.5 text-blue-300" />{t("Enrolled")}: {dateLabel(selectedEnrollment.enrolledAt, language)}</div></div></div> : <p className="p-4 text-xs text-slate-400">{t("No enrollment found. Choose a batch to get started.")}</p>}
            </section>

            <section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]"><div className="flex items-center justify-between border-b border-blue-400/15 px-4 py-3"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><History className="size-4 text-blue-300" />{t("Payment History")}</h2><span className="text-[10px] text-blue-300">{payments.length} {t("records")}</span></div>
              {payments.length ? <div className="divide-y divide-blue-400/10">{payments.map((payment, index) => <PaymentHistoryRow key={payment.id} payment={payment} index={index} />)}</div> : <p className="px-4 py-5 text-center text-xs text-slate-400">{t("No payment history yet.")}</p>}
            </section>
          </div>

          <div className="space-y-3">
            <section className="rounded-xl border border-blue-500/45 bg-[#07152f] p-3.5 sm:p-4"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><CreditCard className="size-4 text-blue-300" />{t("Pay Now")}</h2><span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-2 py-1 text-[9px] text-blue-300">{t("Manual Payment via bKash")}</span></div>
              <div className="mt-3 flex items-center justify-between rounded-lg border border-blue-400/15 bg-[#091a39] px-3 py-2.5"><div><p className="text-[10px] text-slate-400">{t("Amount to Pay")}</p><p className="text-2xl font-extrabold leading-7 text-sky-400">{selectedInvoice ? money(selectedInvoice.amount, language) : money(0, language)}</p></div><span className="text-xl font-black text-pink-300">bKash</span></div>
              {pendingInvoices.length > 1 && <label className="mt-3 block text-[10px] font-medium text-slate-300">{t("Choose invoice")}<select value={invoiceId} onChange={(event) => { setSelectedInvoiceId(event.target.value); setSuccess(false); }} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/20 bg-[#091a39] px-3 text-xs text-white outline-none focus:border-sky-400">{pendingInvoices.map((invoice) => <option key={invoice.id} value={invoice.id}>{monthLabel(invoice.billingMonth, language)} · {money(invoice.amount, language)}</option>)}</select></label>}
              {instructions?.configured && instructions.praNumber ? <div className="mt-3 rounded-lg border border-blue-400/20 bg-blue-500/[0.06] p-3"><p className="text-[10px] font-bold text-slate-200">ⓘ {t("Payment Instructions")}</p><ol className="mt-1.5 space-y-1 pl-5 text-[10px] leading-4 text-slate-400"><li>{t("Open your bKash app and choose Send Money.")}</li><li>{t("Send the exact amount to")} <strong className="text-amber-300">{instructions.praNumber}</strong><button type="button" onClick={() => void copyNumber()} className="ml-2 inline-flex items-center gap-1 text-sky-300">{copied ? <Check className="size-3" /> : <Copy className="size-3" />}{copied ? t("Copied") : t("Copy")}</button></li><li>{t("Copy the transaction ID and enter it below.")}</li></ol>{instructions.qrCodeUrl && <a href={instructions.qrCodeUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[10px] font-semibold text-sky-300 underline">{t("View bKash QR code")}</a>}</div> : <div className="mt-3 rounded-lg border border-amber-300/20 bg-amber-300/5 p-3 text-[11px] text-amber-100">{t("Payment instructions are not configured. Please contact support.")}</div>}
              {success || paymentPending ? <div role="status" className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-300/20 bg-emerald-300/5 p-3 text-xs leading-5 text-emerald-200"><CheckCircle2 className="mt-0.5 size-4 shrink-0" />{t("Your payment is awaiting verification. Do not submit another payment for this invoice.")}</div> : selectedInvoice ? <form onSubmit={(event) => void handleSubmit(event)} className="mt-3 space-y-2.5"><label className="block text-[10px] font-semibold text-slate-300">{t("Transaction ID (TrxID)")}<input value={transactionId} onChange={(event) => setTransactionId(event.target.value)} required minLength={5} maxLength={64} pattern="[A-Za-z0-9]+" placeholder={t("Enter your bKash transaction ID")} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/20 bg-[#091a39] px-3 text-xs text-white outline-none placeholder:text-slate-500 focus:border-sky-400" /></label><label className="block text-[10px] font-semibold text-slate-300">{t("Sender bKash number")}<input value={senderNumber} onChange={(event) => setSenderNumber(event.target.value)} required type="tel" inputMode="numeric" pattern="01[3-9][0-9]{8}" maxLength={11} placeholder="01XXXXXXXXX" className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/20 bg-[#091a39] px-3 text-xs text-white outline-none placeholder:text-slate-500 focus:border-sky-400" /></label>{error && <p role="alert" className="text-[11px] text-rose-300">{error}</p>}<button disabled={!instructions?.configured || !instructions.praNumber} className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 text-xs font-bold text-white shadow-lg shadow-blue-950/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"><CheckCircle2 className="size-4" />{t("Submit Payment")}</button></form> : <p className="mt-3 rounded-lg border border-emerald-300/15 bg-emerald-300/5 p-3 text-xs text-emerald-200">{t("You have no outstanding invoices. Your payments are up to date.")}</p>}
            </section>

            <section className="flex items-center gap-3 rounded-xl border border-blue-500/35 bg-[#07152f] p-3.5"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300"><CircleHelp className="size-5" /></span><div className="min-w-0 flex-1"><h2 className="text-xs font-bold text-white">{t("Need Help?")}</h2><p className="mt-1 text-[10px] leading-4 text-slate-400">{t("If you face any issue with payment, contact our support team.")}</p></div><a href="/contact" className="shrink-0 rounded-full border border-blue-400/40 px-3 py-2 text-[10px] font-bold text-blue-200 transition hover:bg-blue-500/10">{t("Contact Support")}</a></section>
          </div>
        </div>
      )}
    </main>
  );
}

function PaymentHistoryRow({ payment, index }: { payment: StudentPayment; index: number }) {
  const { t, language } = useLanguage();
  const amount = payment.allocations.reduce((total, allocation) => total + Number(allocation.invoice.amount), 0);
  const month = payment.allocations[0]?.invoice.billingMonth;
  const trx = payment.transactionId;
  const createdAt = payment.createdAt;
  return <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-2.5 text-[10px] sm:grid-cols-[1.25fr_1fr_.75fr_auto]"><div className="min-w-0"><p className="truncate font-semibold text-slate-200">{month ? monthLabel(month, language) : `${t("Payment")} ${index + 1}`}</p><p className="mt-0.5 text-slate-500">{trx ? `${t("Transaction ID")}: ${trx}` : dateLabel(createdAt, language)}</p></div><p className="text-right font-bold text-white">{money(amount, language)}</p><span className={`justify-self-end rounded-full px-2 py-1 text-[9px] font-bold ${statusStyle(payment.status)}`}>{t(payment.status)}</span><span className="hidden text-right text-slate-500 sm:block">{dateLabel(createdAt, language)}</span></div>;
}

function PaymentSummarySkeleton() {
  return <section aria-busy="true" aria-label="Loading payment summary" className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">{[0, 1, 2].map((item) => <article key={item} className="flex min-h-[76px] items-center gap-3 rounded-xl border border-blue-500/40 bg-[#07152f] px-4 py-3"><span className={`size-10 animate-pulse rounded-xl ${item === 2 ? "bg-emerald-400/10" : "bg-blue-400/10"}`} /><div className="flex-1"><span className="block h-2.5 w-20 animate-pulse rounded bg-slate-400/20" /><span className="mt-2 block h-5 w-24 animate-pulse rounded bg-white/10" /></div></article>)}</section>;
}

function PaymentPageSkeleton() {
  return <div aria-busy="true" aria-label="Loading payment details" className="mt-3 grid gap-3 xl:grid-cols-[1.03fr_1fr]"><div className="space-y-3"><section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]"><div className="flex items-center justify-between border-b border-blue-400/15 px-4 py-3"><span className="h-4 w-36 animate-pulse rounded bg-white/10" /><span className="h-5 w-24 animate-pulse rounded-full bg-emerald-400/10" /></div><div className="flex gap-3 p-3.5"><span className="size-[76px] shrink-0 animate-pulse rounded-xl bg-blue-400/10" /><div className="flex-1 space-y-2"><span className="block h-4 w-3/4 animate-pulse rounded bg-white/10" /><span className="block h-3 w-1/2 animate-pulse rounded bg-slate-300/10" /><span className="mt-3 block h-3 w-2/3 animate-pulse rounded bg-slate-300/10" /></div></div></section><section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]"><div className="flex items-center justify-between border-b border-blue-400/15 px-4 py-3"><span className="h-4 w-32 animate-pulse rounded bg-white/10" /><span className="h-3 w-12 animate-pulse rounded bg-blue-300/10" /></div><div className="divide-y divide-blue-400/10">{[0, 1, 2].map((row) => <div key={row} className="flex items-center gap-3 px-4 py-3"><span className="flex-1"><span className="block h-3 w-32 animate-pulse rounded bg-white/10" /><span className="mt-2 block h-2.5 w-24 animate-pulse rounded bg-slate-300/10" /></span><span className="h-3 w-12 animate-pulse rounded bg-white/10" /><span className="h-4 w-14 animate-pulse rounded-full bg-emerald-400/10" /></div>)}</div></section></div><div className="space-y-3"><section className="rounded-xl border border-blue-500/45 bg-[#07152f] p-3.5 sm:p-4"><div className="flex justify-between"><span className="h-4 w-20 animate-pulse rounded bg-white/10" /><span className="h-5 w-28 animate-pulse rounded-full bg-blue-400/10" /></div><div className="mt-3 h-[58px] animate-pulse rounded-lg border border-blue-400/15 bg-[#091a39]" /><div className="mt-3 h-24 animate-pulse rounded-lg border border-blue-400/15 bg-blue-500/[.04]" /><div className="mt-3 space-y-2">{[0, 1].map((row) => <div key={row} className="h-10 animate-pulse rounded-lg border border-blue-400/15 bg-[#091a39]" />)}</div><div className="mt-3 h-10 animate-pulse rounded-full bg-blue-500/20" /></section><section className="flex items-center gap-3 rounded-xl border border-blue-500/35 bg-[#07152f] p-3.5"><span className="size-10 animate-pulse rounded-xl bg-amber-400/10" /><span className="flex-1"><span className="block h-3 w-20 animate-pulse rounded bg-white/10" /><span className="mt-2 block h-2.5 w-full animate-pulse rounded bg-slate-300/10" /></span><span className="h-8 w-24 animate-pulse rounded-full bg-blue-400/10" /></section></div></div>;
}
