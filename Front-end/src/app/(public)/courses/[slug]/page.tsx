import { Suspense } from "react";
import { CourseDetails } from "@/components/public/catalog-pages";
import LocalizedLoading from "@/components/ui/localized-loading";

export default function CourseDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<LocalizedLoading message="Loading course details..." />}>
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
