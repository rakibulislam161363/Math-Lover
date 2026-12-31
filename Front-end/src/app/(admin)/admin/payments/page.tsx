"use client";

import AdminResourceList from "../../_component/AdminResourceList";
import { getAdminPaymentHistory, type AdminPayment } from "@/api/payments.api";

export default function AdminPaymentsPage() {
  return <AdminResourceList<AdminPayment> title="Payments" queryKey="payments" queryFn={getAdminPaymentHistory} emptyMessage="No payment records yet." renderRow={(payment) => <div className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{payment.student.fullName}</p><p className="mt-1 text-xs text-slate-400">{payment.status} · {payment.currency}</p></div><span className="shrink-0 text-sm font-bold text-white">{payment.currency} {Number(payment.amount).toLocaleString("en-BD")}</span></div>} />;
}
