"use client";

import AdminResourceList from "../../_component/AdminResourceList";
import { getAdminCourses } from "@/api/admin.api";

export default function AdminCoursesPage() {
  return <AdminResourceList title="Courses" queryKey="courses" queryFn={getAdminCourses} emptyMessage="No courses available yet." renderRow={(course) => <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold text-white">{course.title}</p><p className="mt-1 text-xs text-slate-400">{course.classLevel}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${course.isPublished ? "bg-emerald-400/10 text-emerald-300" : "bg-amber-400/10 text-amber-300"}`}>{course.isPublished ? "Published" : "Draft"}</span></div>} />;
}
