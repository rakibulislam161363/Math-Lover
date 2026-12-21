import { Suspense } from "react";
import BatchCheckout from "@/components/public/batch-checkout";

export default function CheckoutPage({
  params,
}: {
  params: Promise<{ batchId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-screen max-w-4xl px-4 py-12 sm:px-8">
          <div
            aria-hidden="true"
            className="h-24 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]"
          />
        </main>
      }
    >
      <ResolvedCheckout params={params} />
    </Suspense>
  );
}

async function ResolvedCheckout({
  params,
}: {
  params: Promise<{ batchId: string }>;
}) {
  const { batchId } = await params;
  return <BatchCheckout batchId={batchId} />;
}
