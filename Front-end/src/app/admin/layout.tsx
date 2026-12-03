import Link from "next/link";

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-[#02090e] text-white">
      <aside className="fixed inset-y-0 left-0 w-64 border-r border-white/10 p-6">
        <p className="font-bold text-cyan-200">Math Lover Admin</p>
        <nav className="mt-8 flex flex-col gap-3 text-sm text-slate-300">
          <Link href="/admin">Overview</Link>
          <Link href="/admin/users">Users</Link>
          <Link href="/admin/courses">Courses</Link>
        </nav>
      </aside>
      <main className="ml-64 px-8 py-10">{children}</main>
    </div>
  );
}
