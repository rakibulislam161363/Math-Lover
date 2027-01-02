"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteAdminStudent, getAdminEnrollments, updateAdminEnrollment, type AdminEnrollment } from "@/api/admin.api";
import { useLanguage } from "@/providers/language.provider";
import StudentFilters from "./StudentFilters";
import StudentManagementHeader from "./StudentManagementHeader";
import StudentStats from "./StudentStats";
import StudentTable, { StudentTableSkeleton } from "./StudentTable";

type EditableStatus = "ACTIVE" | "SUSPENDED" | "CANCELLED";

function getGrowthRate(enrollments: AdminEnrollment[]) {
  const now = Date.now();
  const recentStart = now - 30 * 24 * 60 * 60 * 1000;
  const previousStart = now - 60 * 24 * 60 * 60 * 1000;
  const recent = new Set(enrollments.filter((item) => {
    const date = new Date(item.enrolledAt).getTime();
    return date >= recentStart && date <= now;
  }).map((item) => item.student.id)).size;
  const previous = new Set(enrollments.filter((item) => {
    const date = new Date(item.enrolledAt).getTime();
    return date >= previousStart && date < recentStart;
  }).map((item) => item.student.id)).size;
  return previous ? Math.round(((recent - previous) / previous) * 100) : recent ? 100 : 0;
}

export default function StudentManagementClient() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const studentsQuery = useQuery({ queryKey: ["admin", "students"], queryFn: getAdminEnrollments });
  const [search, setSearch] = useState("");
  const [batch, setBatch] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [status, setStatus] = useState("");
  const [actionError, setActionError] = useState("");
  const enrollments = studentsQuery.data ?? [];
  const statusMutation = useMutation({
    mutationFn: updateAdminEnrollment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "students"] }),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteAdminStudent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "students"] }),
  });

  const uniqueStudents = new Map<string, AdminEnrollment>();
  for (const enrollment of enrollments) {
    const previous = uniqueStudents.get(enrollment.student.id);
    if (!previous || enrollment.status === "ACTIVE") uniqueStudents.set(enrollment.student.id, enrollment);
  }
  const uniqueEnrollments = [...uniqueStudents.values()];
  const activeAccounts = uniqueEnrollments.filter((item) => item.student.isActive);
  const active = activeAccounts.filter((item) => item.status === "ACTIVE").length;
  const inactive = activeAccounts.length - active;
  const batches = [...new Map(enrollments.map((item) => [item.batch.id, { id: item.batch.id, title: item.batch.title }])).values()];
  const classes = [...new Set(enrollments.map((item) => item.batch.course.classLevel))].sort();

  const filtered = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return enrollments.filter((item) => {
      const searchMatch = !normalizedSearch || [item.student.fullName, item.student.email, item.student.id].some((value) => value.toLowerCase().includes(normalizedSearch));
      const batchMatch = !batch || item.batch.id === batch;
      const classMatch = !classLevel || item.batch.course.classLevel === classLevel;
      const statusMatch = status === "DELETED"
        ? !item.student.isActive
        : item.student.isActive && (!status || (status === "INACTIVE" ? item.status !== "ACTIVE" : item.status === status));
      return searchMatch && batchMatch && classMatch && statusMatch;
    });
  }, [batch, classLevel, enrollments, search, status]);

  async function updateStatus(enrollment: AdminEnrollment, nextStatus: EditableStatus, reason: string) {
    setActionError("");
    try {
      await statusMutation.mutateAsync({ enrollmentId: enrollment.id, status: nextStatus, reason });
    } catch (error) {
      const message = error instanceof Error ? error.message : t("Could not update enrollment. Please try again.");
      setActionError(message);
      throw error;
    }
  }

  async function deleteStudent(student: AdminEnrollment["student"]) {
    setActionError("");
    try {
      await deleteMutation.mutateAsync(student.id);
    } catch (error) {
      const message = error instanceof Error ? error.message : t("Could not delete student. Please try again.");
      setActionError(message);
      throw error;
    }
  }

  return <div className="mx-auto w-full max-w-[1440px] space-y-2.5 px-3 py-3 sm:space-y-3 sm:px-5 sm:py-4 xl:px-7">
    <StudentManagementHeader />
    {studentsQuery.isPending ? <>
      <div aria-hidden="true" className="grid animate-pulse grid-cols-2 gap-2 sm:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-[66px] rounded-xl bg-blue-900/20" />)}</div>
      <StudentTableSkeleton />
    </> : studentsQuery.isError ? <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-500/[.06] p-4 text-sm text-rose-200">{t("Could not load student data. Please refresh and try again.")}</p> : <>
      <StudentStats total={activeAccounts.length} active={active} inactive={inactive} growth={getGrowthRate(activeAccounts)} />
      <StudentFilters search={search} onSearch={setSearch} batch={batch} onBatch={setBatch} classLevel={classLevel} onClassLevel={setClassLevel} status={status} onStatus={setStatus} batches={batches} classes={classes} />
      <StudentTable rows={filtered} onUpdate={updateStatus} onDelete={deleteStudent} isSaving={statusMutation.isPending} isDeleting={deleteMutation.isPending} actionError={actionError} onClearActionError={() => setActionError("")} />
    </>}
  </div>;
}
