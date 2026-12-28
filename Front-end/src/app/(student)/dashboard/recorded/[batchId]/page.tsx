import { Suspense } from "react";
import RecordedCourseClient from "../../../_component/recorded-class/RecordedCourseClient";

async function RecordedCourseRoute({
  params,
}: {
  params: Promise<{ batchId: string }>;
}) {
  const { batchId } = await params;
  return <RecordedCourseClient batchId={batchId} />;
}

export default function RecordedCoursePage({
  params,
}: {
  params: Promise<{ batchId: string }>;
}) {
  return (
    <Suspense fallback={<main className="min-h-[calc(100vh-64px)] bg-[#050D20]" />}>
      <RecordedCourseRoute params={params} />
    </Suspense>
  );
}
