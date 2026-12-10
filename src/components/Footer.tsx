"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { PLATFORM_TOKEN } from "@/lib/pump/constants";
import { shortAddr } from "@/lib/format";

export function Footer() {
  const [copied, setCopied] = useState(false);

  const copyCa = () => {
    navigator.clipboard.writeText(PLATFORM_TOKEN.MINT);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <footer className="border-t border-white/[0.07] bg-[#0A0A0A]">
      <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 px-4 py-6 text-[12px] text-white/40 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <img
            src="/callsplit-icon.svg"
            alt="Callsplit"
            className="h-4 w-4 object-contain opacity-80"
          />
          <span className="font-medium text-white/75">Callsplit</span>
          <span>·</span>
          <span>Pump.fun native fee routing</span>
          <span className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">1h sweeps · 5m TWAP verified</span>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <Link href="/" className="transition-colors hover:text-white">
            Home
          </Link>
          <Link href="/explore" className="transition-colors hover:text-white">
            Explore
          </Link>
          <Link href="/payments" className="transition-colors hover:text-white">
            Payments
          </Link>
          <Link href="/launch" className="transition-colors hover:text-white">
            Launch
          </Link>
          <Link href="/claim" className="transition-colors hover:text-white">
            Claim
          </Link>
          <Link href="/flywheel" className="transition-colors hover:text-white">
            Flywheel
          </Link>
          <Link href="/protocol" className="transition-colors hover:text-white">
            Docs
          </Link>

          {PLATFORM_TOKEN.MINT ? (
            <button
              onClick={copyCa}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] px-2.5 py-1 font-mono text-[11px] text-white/60 transition-colors hover:border-white/[0.2] hover:text-white"
            >
              <span>{shortAddr(PLATFORM_TOKEN.MINT, 4)}</span>
              {copied ? (
                <Check className="h-3 w-3 text-[#22C55E]" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </button>
          ) : (
            <span className="inline-flex items-center rounded-full border border-white/[0.08] px-2.5 py-1 font-mono text-[11px] text-white/35">
              CA pending
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
