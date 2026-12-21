"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";

export default function ClientScript({
  url,
  performance,
  seo,
  improvements,
}: {
  url: string;
  performance: number | null;
  seo: number | null;
  improvements: string[];
}) {
  const [copied, setCopied] = useState(false);
  const first = improvements.slice(0, 3);
  const script = [
    "Hi! I took a closer look at your website, " + url + ", and spotted a few opportunities that could help more visitors find you and take action.",
    "On the mobile experience, the current performance score is " + (performance === null ? "not available" : performance + " out of 100") + ", and the SEO score is " + (seo === null ? "not available" : seo + " out of 100") + ".",
    first.length ? "A few areas worth reviewing are: " + first.join("; ") + "." : "I would like to review the site's search visibility, page experience, and conversion journey in more detail.",
    "Improving these areas can make the site easier to discover, faster to use, and clearer for potential customers.",
    "Would you be open to a quick 10–15 minute conversation? I can walk you through the findings and suggest which improvements to prioritize first."
  ].join("\n\n");

  async function copyScript() {
    try {
      await navigator.clipboard.writeText(script);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="lp-card-soft p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-xl bg-violet-400/10 text-violet-200"><MessageCircle size={17} /></span>
          <div>
            <h3 className="text-base font-semibold text-white">How to talk to the client</h3>
            <p className="mt-0.5 text-xs text-slate-400">A friendly, consultative opening you can personalize.</p>
          </div>
        </div>
        <button type="button" onClick={copyScript} className="lp-button lp-button-secondary">
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Copied" : "Copy script"}
        </button>
      </div>
      <blockquote className="mt-4 whitespace-pre-line rounded-xl border border-white/[0.07] bg-slate-950/35 p-4 text-sm leading-7 text-slate-300">
        {script}
      </blockquote>
      <p className="mt-3 text-xs leading-5 text-slate-500">Use this as a starting point, verify the findings before contacting the business, and avoid promising specific ranking or revenue outcomes.</p>
    </section>
  );
}
