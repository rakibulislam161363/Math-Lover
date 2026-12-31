"use client";

import AdminResourceList from "../../_component/AdminResourceList";
import { getAdminBatches } from "@/api/admin.api";
import { getBatchSessions, type LiveSession } from "@/api/live-classes.api";

async function getAdminLiveClasses(): Promise<LiveSession[]> {
  const batches = await getAdminBatches();
  const results = await Promise.allSettled(batches.map((batch) => getBatchSessions(batch.id)));
  return results.flatMap((result) => result.status === "fulfilled" ? result.value : []).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export default function AdminLiveClassesPage() {
  return <AdminResourceList<LiveSession> title="Live Classes" queryKey="live-classes" queryFn={getAdminLiveClasses} emptyMessage="No live classes are scheduled." renderRow={(session) => <div className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{session.title}</p><p className="mt-1 text-xs text-slate-400">{session.topic || "Live class"}</p></div><div className="shrink-0 text-right"><p className="text-xs text-slate-300">{new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(session.startsAt))}</p><p className="mt-1 text-[10px] text-slate-500">{session.status}</p></div></div>} />;
}
