"use client";

import AdminResourceList from "../../_component/AdminResourceList";
import { getAdminEnrollments } from "@/api/admin.api";
import { getInvoices, type Invoice } from "@/api/payments.api";

type AdminInvoiceRow = { invoice: Invoice; studentName: string; batchTitle: string };

async function getAdminInvoices(): Promise<AdminInvoiceRow[]> {
  const enrollments = await getAdminEnrollments();
  const groups = await Promise.all(enrollments.map(async (enrollment) => ({
    enrollment,
    invoices: await getInvoices(enrollment.id).catch(() => []),
  })));
  return groups.flatMap(({ enrollment, invoices }) => invoices.map((invoice) => ({
    invoice,
    studentName: enrollment.student.fullName,
    batchTitle: enrollment.batch.title,
  })));
}

export default function AdminInvoicesPage() {
  return <AdminResourceList<AdminInvoiceRow> title="Invoices" queryKey="invoices" queryFn={getAdminInvoices} emptyMessage="No invoices available yet." renderRow={({ invoice, studentName, batchTitle }) => <div className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{studentName} · {batchTitle}</p><p className="mt-1 text-xs text-slate-400">{new Intl.DateTimeFormat("en-BD", { month: "long", year: "numeric" }).format(new Date(invoice.billingMonth))}</p></div><div className="shrink-0 text-right"><p className="text-sm font-bold text-white">{invoice.currency ?? "BDT"} {Number(invoice.amount).toLocaleString("en-BD")}</p><p className="mt-1 text-[10px] text-slate-400">{invoice.status}</p></div></div>} />;
}
