"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock3, ReceiptText, RotateCcw, XCircle } from "lucide-react";
import {
  decideAdminPayment,
  getAdminPaymentHistory,
  getPendingAdminPayments,
  type AdminPayment,
} from "@/api/payments.api";
import { toast } from "@/components/ui/toast";
import { useLanguage } from "@/providers/language.provider";

function formatMoney(payment: AdminPayment) {
  return `${payment.currency} ${Number(payment.amount).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AdminPaymentsPage() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"pending" | "history">("pending");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const pendingQuery = useQuery({
    queryKey: ["admin-pending-payments"],
    queryFn: getPendingAdminPayments,
  });
  const historyQuery = useQuery({
    queryKey: ["admin-payment-history"],
    queryFn: getAdminPaymentHistory,
  });

  const decisionMutation = useMutation({
    mutationFn: decideAdminPayment,
    onSuccess: (_data, variables) => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-pending-payments"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-payment-history"] }),
      ]);
      setRejectingId(null);
      setReason("");
      toast.add({
        title: variables.decision === "APPROVED" ? t("Payment approved") : t("Payment rejected"),
        description: t("The payment review was saved successfully."),
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: t("Could not review payment"),
        description: error.message || t("Please try again."),
        type: "error",
      });
    },
  });

  const pending = pendingQuery.data ?? [];
  const history = historyQuery.data ?? [];
  const payments = tab === "pending" ? pending : history;
  const isLoading = tab === "pending" ? pendingQuery.isPending : historyQuery.isPending;
  const isError = tab === "pending" ? pendingQuery.isError : historyQuery.isError;

  function approve(paymentId: string) {
    decisionMutation.mutate({ paymentId, decision: "APPROVED" });
  }

  function reject(paymentId: string) {
    if (!reason.trim()) {
      toast.add({
        title: t("Rejection reason required"),
        description: t("Please explain why this payment is rejected."),
        type: "error",
      });
      return;
    }
    decisionMutation.mutate({ paymentId, decision: "REJECTED", reason: reason.trim() });
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-7 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-400">{t("Admin")}</p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">{t("Payment Approvals")}</h1>
          <p className="mt-2 text-sm text-slate-400">{t("Review student payment requests before activating invoices.")}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            void Promise.all([
              queryClient.invalidateQueries({ queryKey: ["admin-pending-payments"] }),
              queryClient.invalidateQueries({ queryKey: ["admin-payment-history"] }),
            ]);
          }}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm font-medium text-slate-200 hover:bg-white/[0.08]"
        >
          <RotateCcw className="size-4" />
          {t("Refresh")}
        </button>
      </div>

      <div className="mt-6 flex gap-2 border-b border-white/10">
        <button
          type="button"
          onClick={() => setTab("pending")}
          className={`border-b-2 px-4 pb-3 text-sm font-semibold transition ${tab === "pending" ? "border-blue-400 text-blue-300" : "border-transparent text-slate-400 hover:text-slate-200"}`}
        >
          {t("Pending")} ({pending.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("history")}
          className={`border-b-2 px-4 pb-3 text-sm font-semibold transition ${tab === "history" ? "border-blue-400 text-blue-300" : "border-transparent text-slate-400 hover:text-slate-200"}`}
        >
          {t("History")} ({history.length})
        </button>
      </div>

      {isLoading ? (
        <div className="mt-5 grid gap-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-44 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.04]" />
          ))}
        </div>
      ) : isError ? (
        <div className="mt-5 rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] p-5 text-sm text-rose-300">
          {t("Could not load payment requests.")}
        </div>
      ) : payments.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#0B1730] px-5 py-14 text-center">
          {tab === "pending" ? (
            <Clock3 className="mx-auto size-8 text-slate-500" />
          ) : (
            <ReceiptText className="mx-auto size-8 text-slate-500" />
          )}
          <p className="mt-3 font-semibold text-slate-200">
            {tab === "pending" ? t("No pending payments") : t("No payment history")}
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-4">
          {payments.map((payment) => {
            const invoice = payment.allocations[0]?.invoice;
            const latestVerification = payment.verifications[0];
            return (
              <article key={payment.id} className="overflow-hidden rounded-2xl border border-[#1E3A8A]/60 bg-[#0B1730]">
                <div className="grid gap-5 p-5 md:grid-cols-[1.4fr_1fr_auto]">
                  <div>
                    <p className="text-xs font-medium text-slate-500">{t("Student")}</p>
                    <p className="mt-1 font-semibold text-white">{payment.student.fullName}</p>
                    <p className="mt-1 text-xs text-slate-400">{payment.student.email}</p>
                    {payment.student.phone && <p className="mt-1 text-xs text-slate-400">{payment.student.phone}</p>}
                    <p className="mt-3 text-xs text-slate-500">
                      {payment.enrollment.batch.course.title} · {payment.enrollment.batch.title}
                    </p>
                  </div>
                  <div className="text-sm">
                    <p className="text-xs font-medium text-slate-500">{t("Payment Details")}</p>
                    <p className="mt-1 text-lg font-bold text-cyan-300">{formatMoney(payment)}</p>
                    <p className="mt-2 text-slate-300">{t("Sender")}: <span className="text-slate-100">{payment.senderNumber || "-"}</span></p>
                    <p className="mt-1 break-all text-slate-300">{t("Transaction ID")}: <span className="font-mono text-slate-100">{payment.transactionId || "-"}</span></p>
                    {invoice && (
                      <p className="mt-1 text-slate-400">{t("Invoice")}: {new Intl.DateTimeFormat("en-BD", { month: "long", year: "numeric" }).format(new Date(invoice.billingMonth))}</p>
                    )}
                    <p className="mt-2 text-xs text-slate-500">{formatDate(payment.createdAt)}</p>
                  </div>
                  <div className="flex items-start justify-end md:min-w-44">
                    {tab === "pending" ? (
                      <div className="flex w-full flex-col gap-2 md:w-auto">
                        <button
                          type="button"
                          disabled={decisionMutation.isPending}
                          onClick={() => approve(payment.id)}
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-white hover:bg-emerald-400 disabled:opacity-60"
                        >
                          <CheckCircle2 className="size-4" />
                          {t("Approve")}
                        </button>
                        <button
                          type="button"
                          disabled={decisionMutation.isPending}
                          onClick={() => {
                            setRejectingId(payment.id);
                            setReason("");
                          }}
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/[0.08] px-4 text-sm font-semibold text-rose-300 hover:bg-rose-500/[0.14] disabled:opacity-60"
                        >
                          <XCircle className="size-4" />
                          {t("Reject")}
                        </button>
                      </div>
                    ) : (
                      <div className="text-right">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${latestVerification?.decision === "APPROVED" ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>
                          {latestVerification?.decision || payment.status}
                        </span>
                        {latestVerification?.reason && (
                          <p className="mt-2 max-w-48 text-xs leading-5 text-slate-400">{latestVerification.reason}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                {rejectingId === payment.id && (
                  <div className="border-t border-rose-400/15 bg-rose-500/[0.04] p-5">
                    <label className="block text-sm font-medium text-slate-200" htmlFor={`reject-${payment.id}`}>
                      {t("Rejection reason")}
                    </label>
                    <textarea
                      id={`reject-${payment.id}`}
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      rows={3}
                      maxLength={1000}
                      placeholder={t("Explain why this payment cannot be approved")}
                      className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-[#07101f] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-rose-400/50"
                    />
                    <div className="mt-3 flex justify-end gap-2">
                      <button type="button" onClick={() => setRejectingId(null)} className="h-9 rounded-lg px-3 text-sm text-slate-400 hover:bg-white/[0.06] hover:text-white">
                        {t("Cancel")}
                      </button>
                      <button
                        type="button"
                        disabled={decisionMutation.isPending}
                        onClick={() => reject(payment.id)}
                        className="h-9 rounded-lg bg-rose-500 px-3 text-sm font-semibold text-white hover:bg-rose-400 disabled:opacity-60"
                      >
                        {t("Confirm rejection")}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
