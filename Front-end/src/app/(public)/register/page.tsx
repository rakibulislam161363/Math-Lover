import RegisterForm from "@/src/components/form/register-form";

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[#02090e] px-6 py-16 text-white">
      <section className="mx-auto max-w-md rounded-3xl border border-white/10 bg-[#07151c] p-8">
        <h1 className="text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-slate-400">Start your Math Lover journey.</p>
        <RegisterForm />
      </section>
    </main>
  );
}
