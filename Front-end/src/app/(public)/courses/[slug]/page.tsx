import { Suspense } from "react";
import { CourseDetails } from "@/src/components/public/catalog-pages";

export default function CourseDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<main className="min-h-screen px-6 py-14 text-slate-300">Loading course...</main>}>
      <ResolvedCourseDetails params={params} />
    </Suspense>
  );
}

async function ResolvedCourseDetails({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CourseDetails key={slug} slug={slug} />;
}
