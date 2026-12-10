"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatCountdown, formatMc, formatSol, shortAddr, timeAgo } from "@/lib/format";
import type { FlywheelStats } from "@/lib/types";

export default function FlywheelPage() {
  const [stats, setStats] = useState<FlywheelStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState("--:--:--");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/flywheel");
      setStats(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!stats?.nextSettlementAt) return;
    const tick = () => setCountdown(formatCountdown(stats.nextSettlementAt));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [stats?.nextSettlementAt]);

  if (loading || !stats) {
    return (
      <div className="space-y-6 pt-8">
        <div className="h-14 w-64 animate-pulse rounded-xl bg-[#171717]" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-white/[0.06] bg-[#171717]"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pt-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Flywheel
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-white/45">
            Every hour, coins without a verified 2x+ callout automatically sweep their
            Pump.fun &amp; PumpSwap creator fee vault into buying back and burning{" "}
            <span className="text-white">$CALLSPLIT</span>.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#171717] px-3.5 py-1.5 text-xs text-white/60">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
          Hourly sweep crank · Round #{stats.currentRound}
        </div>
      </div>

      {/* 4-Tile Bento Metrics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
          <div className="text-[13px] text-white/45">SOL swept to $CALLSPLIT</div>
          <div className="money-figure mt-2 text-2xl font-semibold text-white">
            {formatSol(stats.totalSolSweptToBuyback)}
          </div>
          <div className="mt-1 text-xs text-white/35">
            Across {Math.max(1, stats.currentRound - 1)} hourly rounds
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
          <div className="text-[13px] text-white/45">$CALLSPLIT burned</div>
          <div className="money-figure mt-2 text-2xl font-semibold text-white">
            {(stats.totalCallBurned / 1_000_000).toFixed(2)}M
          </div>
          <div className="mt-1 text-xs text-white/35">
            {stats.platformTokenMc > 0 ? (
              <span className="text-[#22C55E]">MC {formatMc(stats.platformTokenMc)}</span>
            ) : (
              "Pending token launch"
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
          <div className="text-[13px] text-white/45">Paid to callers</div>
          <div className="money-figure mt-2 text-2xl font-semibold text-[#22C55E]">
            {formatSol(stats.totalSolPaidToCallers)}
          </div>
          <div className="mt-1 text-xs text-white/35">
            {stats.totalQualified5xCalls} qualified calls
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
          <div className="text-[13px] text-white/45">Next 1h sweep</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-white">
            {countdown}
          </div>
          <div className="mt-1 font-mono text-[11px] text-white/35">
            {stats.platformTokenMint
              ? shortAddr(stats.platformTokenMint, 5)
              : "CA pending"}
          </div>
        </div>
      </div>

      {/* Buyback & Burn Ledger */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717]">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <h2 className="text-sm font-medium text-white">Buyback &amp; burn ledger</h2>
          <span className="text-xs text-white/40">Auto-routed via Jupiter</span>
        </div>

        {stats.recentBuybacks.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-white/45">
            No buyback sweeps recorded yet. Completed 1-hour rounds without a 2x+ call
            appear here automatically.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] text-xs text-white/40">
                  <th className="px-5 py-3 font-medium">Round</th>
                  <th className="px-4 py-3 font-medium">Source coin (&lt;2x)</th>
                  <th className="px-4 py-3 text-right font-medium">SOL swept</th>
                  <th className="px-4 py-3 text-right font-medium">$CALLSPLIT burned</th>
                  <th className="px-4 py-3 font-medium">Tx</th>
                  <th className="px-5 py-3 text-right font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-[13px]">
                {stats.recentBuybacks.map((bb) => (
                  <tr key={bb.id} className="transition-colors hover:bg-white/[0.03]">
                    <td className="px-5 py-3.5 font-mono text-white/45">
                      #{bb.roundNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/coin/${bb.sourceMint}`}
                        className="inline-flex items-center gap-1 font-medium text-white hover:underline"
                      >
                        ${bb.sourceTicker}
                        <ArrowUpRight className="h-3 w-3 text-white/35" />
                      </Link>
                    </td>
                    <td className="money-figure px-4 py-3.5 text-right font-mono text-white">
                      {formatSol(bb.solSwept)}
                    </td>
                    <td className="money-figure px-4 py-3.5 text-right font-mono font-medium text-[#22C55E]">
                      {bb.callTokensBought.toLocaleString()} $CALLSPLIT
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-white/45">
                      {shortAddr(bb.txSignature, 5)}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-white/40">
                      {timeAgo(bb.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
