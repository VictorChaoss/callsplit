"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { PUMP_PROGRAM_ID, PUMPSWAP_AMM_PROGRAM_ID } from "@/lib/pump/constants";

const STEPS = [
  {
    num: "01",
    title: "Launch natively on Pump.fun",
    desc: "Deploy through Callsplit using Pump.fun’s native program (SOL, USDC, or custom pairs). Your coin appears immediately on Pump.fun, Axiom, Photon, and DexScreener with full bonding curve liquidity and automatic PumpSwap graduation.",
  },
  {
    num: "02",
    title: "Call it natively on Pump.fun",
    desc: "Zero signup, zero extra apps. Callers simply post a native Pump.fun callout. Our 24/7 indexer captures the caller’s Solana wallet, entry market cap, and timestamp automatically.",
  },
  {
    num: "03",
    title: "5m TWAP + 15m no-dump verification",
    desc: "Live trade streams compute a 5-minute TWAP so 1-block candle wicks cannot fake a multiple, while monitoring caller wallets for 15 minutes to disqualify anyone who dumps on their own call.",
  },
  {
    num: "04",
    title: "Split creator fees every 1h sweep",
    desc: "At every hourly sweep, accrued bonding curve and PumpSwap creator fees are swept and split fairly across every verified caller who hit the target multiple—with zero follower-count bias.",
  },
];

const TIERS = [
  {
    tier: "Base payout",
    condition: "2.0x – 4.99x (5m TWAP)",
    weight: "1.0× share",
    outcome:
      "Unlocks the shared creator fee pool so early callers who help graduate a coin get paid immediately.",
  },
  {
    tier: "Conviction boost",
    condition: "5.0x – 9.99x (5m TWAP)",
    weight: "2.5× share",
    outcome:
      "2.5× larger share of the hourly creator fee pool for catching real runners early.",
  },
  {
    tier: "Sniper tier",
    condition: "10.0x+ (5m TWAP)",
    weight: "4.0× share",
    outcome:
      "Maximum 4× share multiplier (subject to the 25% max per-wallet equality cap).",
  },
  {
    tier: "Below 2x",
    condition: "0 verified 2x+ calls",
    weight: "Buyback & burn",
    outcome:
      "Fees from coins without a 2x+ call sweep automatically into buying back and burning $CALLSPLIT.",
  },
];

const ANTI_ABUSE = [
  {
    rule: "15-minute no-dump guard",
    detail:
      "Selling >50% of your bag within 15 minutes of posting a Pump.fun callout automatically forfeits your fee share for that round.",
  },
  {
    rule: "5 calls / 24h conviction cap",
    detail:
      "Only a wallet’s first 5 callouts per 24 hours are payout-eligible—preventing shotgun bots from spamming every new launch.",
  },
  {
    rule: "10% rolling hit-rate floor",
    detail:
      "Wallets with a 7-day accuracy below 10% are excluded; high-accuracy callers earn up to a 1.5× weight boost.",
  },
  {
    rule: "Block-0 & wash-pump filters",
    detail:
      "Callouts under $8K entry MC are ignored, and coins require ≥ 25 unique post-call buyers to unlock payouts.",
  },
  {
    rule: "Zero follower-count bias",
    detail:
      "A 50-follower trencher who calls a winner early earns the exact same rate as a 100K-follower KOL. Payouts only measure call quality.",
  },
  {
    rule: "√Multiple + 25% wallet cap",
    detail:
      "Square-root multiple weighting plus a 25% hard cap per wallet (when ≥ 4 callers qualify) keeps distributions fair.",
  },
];

const FAQS = [
  {
    q: "Do callers need to sign up before calling a coin?",
    a: "No. Just post a normal native Pump.fun callout on any coin launched through Callsplit. When your call qualifies, connect that same Solana wallet on /claim, sign a free verification message, and claim your SOL.",
  },
  {
    q: "How often do fee sweeps happen?",
    a: "Creator fee vaults are swept and settled every 1 hour. Qualifying callers can claim their SOL immediately after settlement, while non-2x coins sweep into $CALLSPLIT buyback & burn.",
  },
  {
    q: "How do I know someone can’t claim my SOL?",
    a: "Every claim requires a cryptographic Ed25519 signature from your Phantom or Solflare wallet, verified server-side before the Escrow Vault releases SOL on-chain.",
  },
  {
    q: "Which liquidity pairs are supported?",
    a: "Pump.fun native SOL, USDC, and Custom pairs (including pairing directly with $CALLSPLIT).",
  },
];

export default function ProtocolPage() {
  return (
    <div className="space-y-12 pt-8">
      {/* Header */}
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-medium tracking-tight text-white sm:text-5xl">
          How Callsplit works
        </h1>
        <p className="mt-3 text-base leading-relaxed text-white/45">
          A transparent breakdown of how Callsplit routes Pump.fun &amp; PumpSwap creator
          fees every hour, verifies native callouts on-chain, and blocks dumpers and
          shotgun bots.
        </p>
      </div>

      {/* 4-Step Flow */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-white/50">End-to-end flow</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div
              key={s.num}
              className="rounded-2xl border border-white/[0.06] bg-[#171717] p-6"
            >
              <div className="font-mono text-xs text-white/35">{s.num}</div>
              <h3 className="mt-3 text-[15px] font-medium text-white">{s.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-white/45">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Payout Tiers */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-white/50">Payout tiers</h2>
        <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-white/[0.06] text-xs text-white/40">
                  <th className="px-5 py-3.5 font-medium">Tier</th>
                  <th className="px-4 py-3.5 font-medium">Condition</th>
                  <th className="px-4 py-3.5 font-medium">Weight</th>
                  <th className="px-5 py-3.5 font-medium">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {TIERS.map((t) => (
                  <tr key={t.tier} className="transition-colors hover:bg-white/[0.03]">
                    <td className="px-5 py-4 font-medium text-white">{t.tier}</td>
                    <td className="px-4 py-4 font-mono text-xs text-white/60">
                      {t.condition}
                    </td>
                    <td className="px-4 py-4 font-mono text-xs font-medium text-[#22C55E]">
                      {t.weight}
                    </td>
                    <td className="px-5 py-4 text-white/50">{t.outcome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Anti-Abuse */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-white/50">
          Anti-dump &amp; fairness guardrails
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {ANTI_ABUSE.map((item) => (
            <div
              key={item.rule}
              className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <Check className="h-4 w-4 shrink-0 text-[#22C55E]" />
                {item.rule}
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-white/45">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* On-chain Programs */}
      <section className="rounded-2xl border border-white/[0.06] bg-[#171717] p-6">
        <h2 className="text-sm font-medium text-white">On-chain verification</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4">
            <div className="text-xs text-white/40">Pump.fun program</div>
            <div className="mt-1.5 break-all font-mono text-xs text-white/85">
              {PUMP_PROGRAM_ID}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4">
            <div className="text-xs text-white/40">PumpSwap AMM program</div>
            <div className="mt-1.5 break-all font-mono text-xs text-white/85">
              {PUMPSWAP_AMM_PROGRAM_ID}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4">
            <div className="text-xs text-white/40">Protocol escrow vault</div>
            {process.env.NEXT_PUBLIC_ESCROW_VAULT ? (
              <a
                href={`https://solscan.io/account/${process.env.NEXT_PUBLIC_ESCROW_VAULT}`}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 break-all font-mono text-xs text-[#22C55E] hover:underline"
              >
                {process.env.NEXT_PUBLIC_ESCROW_VAULT}
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </a>
            ) : (
              <div className="mt-1.5 font-mono text-xs text-white/45">
                Pending mainnet deployment
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-white/50">FAQ</h2>
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717]">
          {FAQS.map((f) => (
            <div key={f.q} className="p-5">
              <h3 className="text-sm font-medium text-white">{f.q}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-white/45">
                {f.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTAs */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Link
          href="/launch"
          className="inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-neutral-200"
        >
          Launch a coin
        </Link>
        <Link
          href="/claim"
          className="inline-flex h-11 items-center justify-center rounded-full border border-white/[0.12] px-6 text-sm font-medium text-white transition-colors hover:bg-[#171717]"
        >
          Claim fees
        </Link>
      </div>
    </div>
  );
}
