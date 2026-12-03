import { Suspense } from "react";
import VerifyAccountForm from "@/src/components/form/verify-account-form";

export default function VerifyAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#02090e] px-6 text-white">
      <section className="max-w-md rounded-3xl border border-white/10 bg-[#07151c] p-8 text-center">
        <h1 className="text-3xl font-bold">Verify your account</h1>
        <p className="mt-3 text-slate-400">Enter the verification code sent to your email.</p>
        <Suspense fallback={<p className="mt-6 text-sm text-slate-400">Loading verification form...</p>}>
          <ResolvedVerifyForm searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}

async function ResolvedVerifyForm({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email = "" } = await searchParams;
  return <VerifyAccountForm initialEmail={email} />;
}
