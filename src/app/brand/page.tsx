"use client";

import React, { useState } from "react";
import { Check, Copy, Download } from "lucide-react";

const COPY_BLOCKS = [
  {
    title: "Launch announcement",
    text: `introducing $CALLSPLIT — deploy on pump.fun & route 80% of creator fees straight to verified 2x+ native callers every hour.

• no KOL upfronts
• 5m TWAP verified · 15m no-dump guard
• 1× at 2x+ · 2.5× at 5x+ · 4× at 10x+
• zero 2x calls in the hour? 80% buys & burns $CALLSPLIT`,
  },
  {
    title: "How it works",
    text: `CALLSPLIT — PUMP.FUN CALLER FEE ROUTING

01 / Launch natively on Pump.fun through Callsplit
02 / Callers post native Pump.fun callouts — zero extra apps
03 / Hit 2x+ (5m TWAP) & hold 15m → split 80% of creator fees every 1h
04 / No 2x+ calls in the hour → fees auto-buy & burn $CALLSPLIT`,
  },
];

const PALETTE = [
  { name: "Canvas", hex: "#0A0A0A" },
  { name: "Card", hex: "#171717" },
  { name: "Primary", hex: "#FFFFFF" },
  { name: "Secondary", hex: "#8E8E93" },
  { name: "Payout", hex: "#22C55E" },
];

export default function BrandPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = (id: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-10 pt-8">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">
          Brand kit
        </h1>
        <p className="mt-1.5 text-sm text-white/45">
          Official Callsplit vector marks, monochrome palette, and ready-to-post copy.
        </p>
      </div>

      {/* Vector Logos */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-[#171717] p-6 lg:col-span-8">
          <div>
            <div className="text-sm font-medium text-white">Wordmark (White SVG)</div>
            <div className="mt-4 flex h-44 items-center justify-center rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-8">
              <img
                src="/callsplit-logo-white.svg"
                alt="Callsplit Wordmark"
                className="max-h-14 w-auto object-contain"
              />
            </div>
          </div>
          <a
            href="/callsplit-logo-white.svg"
            download="callsplit-logo-white.svg"
            className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-white text-xs font-medium text-[#0A0A0A] transition-colors hover:bg-neutral-200"
          >
            <Download className="h-3.5 w-3.5" /> Download wordmark SVG
          </a>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-[#171717] p-6 lg:col-span-4">
          <div>
            <div className="text-sm font-medium text-white">Mark (White SVG)</div>
            <div className="mt-4 flex h-44 items-center justify-center rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-8">
              <img
                src="/callsplit-icon.svg"
                alt="Callsplit Mark"
                className="h-20 w-20 object-contain"
              />
            </div>
          </div>
          <a
            href="/callsplit-icon.svg"
            download="callsplit-mark-white.svg"
            className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-white/[0.12] text-xs font-medium text-white transition-colors hover:bg-white/[0.06]"
          >
            <Download className="h-3.5 w-3.5" /> Download mark SVG
          </a>
        </div>
      </div>

      {/* Palette */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-white/50">Color palette</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {PALETTE.map((swatch) => (
            <button
              key={swatch.hex}
              onClick={() => copyText(swatch.hex, swatch.hex)}
              className="group rounded-2xl border border-white/[0.06] bg-[#171717] p-3.5 text-left transition-colors hover:border-white/20"
            >
              <div
                className="h-14 w-full rounded-xl border border-white/[0.1]"
                style={{ backgroundColor: swatch.hex }}
              />
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-white">{swatch.name}</div>
                  <div className="font-mono text-[11px] text-white/45">{swatch.hex}</div>
                </div>
                {copiedId === swatch.hex ? (
                  <Check className="h-3.5 w-3.5 text-[#22C55E]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-white/30 group-hover:text-white/70" />
                )}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Ready-to-Post Copy */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-white/50">Copy templates</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {COPY_BLOCKS.map((block) => (
            <div
              key={block.title}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-[#171717] p-5"
            >
              <div>
                <div className="text-sm font-medium text-white">{block.title}</div>
                <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4 font-mono text-xs leading-relaxed text-white/70">
                  {block.text}
                </pre>
              </div>
              <button
                onClick={() => copyText(block.title, block.text)}
                className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-full border border-white/[0.12] text-xs font-medium text-white transition-colors hover:bg-white/[0.06]"
              >
                {copiedId === block.title ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#22C55E]" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy text
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
