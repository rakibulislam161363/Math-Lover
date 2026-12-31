import { ArrowRight } from "lucide-react";

export default function AdminSectionPage({ title, description, relatedHref, relatedLabel }: {
  title: string;
  description: string;
  relatedHref?: string;
  relatedLabel?: string;
}) {
  return <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
    <p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-300">Admin workspace</p>
    <h1 className="mt-1 text-2xl font-extrabold text-white">{title}</h1>
    <div className="mt-5 rounded-xl border border-blue-500/30 bg-[#061229] p-5">
      <p className="text-sm leading-6 text-slate-300">{description}</p>
      {relatedHref && relatedLabel && <a href={relatedHref} className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-sky-300 hover:text-sky-200">{relatedLabel}<ArrowRight className="size-3" /></a>}
    </div>
  </section>;
}
