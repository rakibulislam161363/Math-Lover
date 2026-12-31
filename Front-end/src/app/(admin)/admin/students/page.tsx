"use client";

import AdminResourceList from "../../_component/AdminResourceList";
import { getAdminEnrollments } from "@/api/admin.api";

export default function AdminStudentsPage() {
  return <AdminResourceList title="Students" queryKey="students" queryFn={getAdminEnrollments} emptyMessage="No students available yet." renderRow={(enrollment) => <div className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{enrollment.student.fullName}</p><p className="mt-1 truncate text-xs text-slate-400">{enrollment.student.email} · {enrollment.batch.title}</p></div><span className="rounded-full bg-blue-400/10 px-2.5 py-1 text-[10px] font-semibold text-blue-200">{enrollment.status}</span></div>} />;
}
