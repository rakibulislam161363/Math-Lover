import { Suspense } from "react";
import { BatchDetails } from "@/src/components/public/catalog-pages";

export default function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<main className="min-h-screen px-6 py-14 text-slate-300">Loading batch...</main>}>
      <ResolvedBatchDetails params={params} />
    </Suspense>
  );
}

async function ResolvedBatchDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BatchDetails key={id} id={id} />;
}
