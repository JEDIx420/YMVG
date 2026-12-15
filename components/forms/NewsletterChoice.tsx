"use client";

import { useState } from "react";
import Link from "next/link";
import { setNewsletterChoice } from "@/app/actions/newsletter";

export default function NewsletterChoice({ initial }: { initial: boolean }) {
  const [enabled, setEnabled] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-6 text-slate-700">
      <h2 className="text-lg font-bold text-blue-950">Regional newsletter</h2>
      <p>Email updates about SWIR events and activities are optional. Change your choice here at any time. Account and approval emails are separate.</p>
      <form onSubmit={async e => {
        e.preventDefault();
        setBusy(true);
        setMessage("");
        try {
          if (await setNewsletterChoice(enabled)) {
            setMessage(enabled ? "Newsletter emails enabled." : "Newsletter emails disabled.");
            return;
          }
        } catch { /* Keep the control available for retry. */ }
        finally { setBusy(false); }
        setMessage("We could not confirm your preference. Please retry or contact the regional office.");
      }} className="flex flex-wrap items-center justify-between gap-4">
        <label className="flex items-center gap-3">
          <input className="size-5" type="checkbox" checked={enabled} disabled={busy} onChange={e => { setEnabled(e.target.checked); setMessage(""); }} />
          Email me the regional newsletter.
        </label>
        <button className="rounded-xl bg-blue-950 px-5 py-3 font-semibold text-white" type="submit" disabled={busy}>{busy ? "Saving…" : "Save email preference"}</button>
      </form>
      <p role="status">{message}</p>
      <Link className="text-blue-800 underline" href="/privacy#requests">Privacy requests and corrections</Link>
    </section>
  );
}
