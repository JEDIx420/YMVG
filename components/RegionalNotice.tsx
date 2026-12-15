import Link from "next/link";
import { PRIVACY_REQUEST, REGION_EMAIL } from "@/lib/privacy";

export default function RegionalNotice({title, children}: {title: string; children: React.ReactNode}) {
  return (
    <article className="mx-auto max-w-3xl px-6 pt-36 pb-24 text-base leading-7 text-slate-700">
      <p className="text-xs font-bold uppercase tracking-widest text-red-700">South West India Region · Victory Web</p>
      <h1 className="mb-3 mt-3 text-4xl font-black tracking-tight text-blue-950 sm:text-5xl">{title}</h1>
      <p className="mb-8 text-sm text-slate-600">Updated 15 December 2026</p>
      <div className="space-y-4 [&_h2]:mt-9 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-blue-950 [&_a]:text-blue-800 [&_a]:underline">
        {children}
        <section id="requests" className="scroll-mt-28 rounded-2xl bg-slate-50 p-6">
          <h2 className="!mt-0">Requests and grievances</h2>
          <p className="mt-3">Write to the SWIR regional office at <a href={PRIVACY_REQUEST}>{REGION_EMAIL}</a> or use the postal address on our <Link href="/contact">contact page</Link>. Mention your club or the listing link and the change you need. We may need to confirm your identity. Please leave out passwords, government IDs and other people’s records.</p>
        </section>
        <nav className="flex gap-6" aria-label="Directory policies">
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/terms">Terms of service</Link>
        </nav>
      </div>
    </article>
  );
}
