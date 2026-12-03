import LoginForm from "@/src/components/form/login-form";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#02090e] px-6 py-16 text-white">
      <section className="mx-auto max-w-md rounded-3xl border border-white/10 bg-[#07151c] p-8">
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-slate-400">Sign in to continue learning.</p>
        <LoginForm />
      </section>
    </main>
  );
}
