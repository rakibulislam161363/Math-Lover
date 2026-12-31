"use client";

import AdminResourceList from "../../_component/AdminResourceList";
import { getAdminBatches, type AdminBatch } from "@/api/admin.api";

export default function AdminBatchesPage() {
  return <AdminResourceList<AdminBatch> title="Batches" queryKey="batches" queryFn={getAdminBatches} emptyMessage="No batches available yet." renderRow={(batch) => <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold text-white">{batch.title}</p><p className="mt-1 text-xs text-slate-400">{batch.course.title} · {batch.course.classLevel}</p></div><span className="rounded-full bg-blue-400/10 px-2.5 py-1 text-[10px] font-semibold text-blue-200">{batch.status}</span></div>} />;
}
