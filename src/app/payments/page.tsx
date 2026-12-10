"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatCountdown, formatMc, formatSol, shortAddr, timeAgo } from "@/lib/format";
import type { FlywheelStats, NativeCallout } from "@/lib/types";

type Tab = "PAYOUTS" | "LEADERBOARD";

interface CallerLeader {
  wallet: string;
  handle: string;
  totalEarnedSol: number;
  callsCount: number;
  bestMultiple: number;
  hitRate: number;
  bestTicker: string;
}

export default function PaymentsPage() {
  const [callouts, setCallouts] = useState<NativeCallout[]>([]);
  const [flywheel, setFlywheel] = useState<FlywheelStats | null>(null);
  const [tab, setTab] = useState<Tab>("PAYOUTS");
  const [countdown, setCountdown] = useState("--:--:--");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/callouts").then((r) => r.json()),
      fetch("/api/flywheel").then((r) => r.json()),
    ])
      .then(([cData, fwData]) => {
        setCallouts(cData.callouts ?? []);
        setFlywheel(fwData);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!flywheel?.nextSettlementAt) return;
    const tick = () => setCountdown(formatCountdown(flywheel.nextSettlementAt));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [flywheel?.nextSettlementAt]);

  const leaderboard = useMemo<CallerLeader[]>(() => {
    const map = new Map<string, CallerLeader>();
    for (const c of callouts) {
      if (c.status === "DISQUALIFIED") continue;
      const earned = c.claimed ? c.claimedSol : c.estimatedPayoutSol;
      const existing = map.get(c.callerWallet);
      if (!existing) {
        map.set(c.callerWallet, {
          wallet: c.callerWallet,
          handle: c.callerHandle,
          totalEarnedSol: earned,
          callsCount: 1,
          bestMultiple: c.peakMultiple,
          hitRate: c.callerHitRate,
          bestTicker: c.coinTicker,
        });
      } else {
        existing.totalEarnedSol = Number((existing.totalEarnedSol + earned).toFixed(3));
        existing.callsCount += 1;
        if (c.peakMultiple > existing.bestMultiple) {
          existing.bestMultiple = c.peakMultiple;
          existing.bestTicker = c.coinTicker;
        }
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => b.totalEarnedSol - a.totalEarnedSol || b.bestMultiple - a.bestMultiple
    );
  }, [callouts]);

  const activePayingCount = useMemo(
    () =>
      callouts.filter(
        (c) => c.status !== "DISQUALIFIED" && (c.claimed || c.estimatedPayoutSol > 0)
      ).length,
    [callouts]
  );

  return (
    <div className="space-y-8 pt-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Payments
          </h1>
          <p className="mt-1.5 text-sm text-white/45">
            Verified creator fee payouts routed to 2x+ Pump.fun callers every hour.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#171717] px-3.5 py-1.5 text-xs text-white/60">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
          Next 1h sweep in <span className="font-mono text-white">{countdown}</span>
        </div>
      </div>

      {/* 3-Tile Apple-Grade KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
          <div className="text-[13px] text-white/45">Paid to callers</div>
          <div className="money-figure mt-2 text-2xl font-semibold text-[#22C55E]">
            {flywheel ? formatSol(flywheel.totalSolPaidToCallers) : "—"}
          </div>
          <div className="mt-1 text-xs text-white/35">80% of creator fees</div>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
          <div className="text-[13px] text-white/45">Qualified payouts</div>
          <div className="money-figure mt-2 text-2xl font-semibold text-white">
            {flywheel ? flywheel.totalQualified5xCalls.toLocaleString() : activePayingCount}
          </div>
          <div className="mt-1 text-xs text-white/35">5m TWAP · 15m hold verified</div>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
          <div className="text-[13px] text-white/45">Top earners tracked</div>
          <div className="money-figure mt-2 text-2xl font-semibold text-white">
            {leaderboard.length}
          </div>
          <div className="mt-1 text-xs text-white/35">Zero follower-count bias</div>
        </div>
      </div>

      {/* Segmented Pill Switcher */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-white/[0.08] bg-[#171717] p-1">
          <button
            type="button"
            onClick={() => setTab("PAYOUTS")}
            className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
              tab === "PAYOUTS"
                ? "bg-white text-[#0A0A0A]"
                : "text-white/55 hover:text-white"
            }`}
          >
            Live payouts
          </button>
          <button
            type="button"
            onClick={() => setTab("LEADERBOARD")}
            className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
              tab === "LEADERBOARD"
                ? "bg-white text-[#0A0A0A]"
                : "text-white/55 hover:text-white"
            }`}
          >
            Top callers
          </button>
        </div>

        <Link
          href="/claim"
          className="inline-flex h-9 items-center justify-center rounded-full border border-white/[0.12] px-4 text-xs font-medium text-white transition-colors hover:bg-[#171717]"
        >
          Claim your fees
        </Link>
      </div>

      {/* Content Table */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717]">
        {loading ? (
          <div className="p-12 text-center text-sm text-white/45">
            Loading payouts...
          </div>
        ) : tab === "PAYOUTS" ? (
          callouts.length === 0 ? (
            <div className="px-6 py-16 text-center text-sm text-white/45">
              No payouts yet. Verified 2x+ Pump.fun callouts will stream here on every
              1-hour sweep.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] text-xs text-white/40">
                  <th className="px-5 py-3.5 font-medium">Caller</th>
                  <th className="px-4 py-3.5 font-medium">Coin</th>
                  <th className="px-4 py-3.5 font-medium">Entry → Now</th>
                  <th className="px-4 py-3.5 text-right font-medium">Multiple</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 text-right font-medium">Fees</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-[13px]">
                {callouts.map((c) => (
                  <tr
                    key={c.id}
                    className="transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-white">{c.callerHandle}</div>
                      <div className="font-mono text-[11px] text-white/35">
                        {shortAddr(c.callerWallet, 4)} · {timeAgo(c.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/coin/${c.mint}`}
                        className="inline-flex items-center gap-1 font-mono text-xs font-medium text-white hover:underline"
                      >
                        ${c.coinTicker}
                        <ArrowUpRight className="h-3 w-3 text-white/35" />
                      </Link>
                    </td>
                    <td className="money-figure px-4 py-3.5 font-mono text-xs text-white/55">
                      {formatMc(c.entryMc)} →{" "}
                      <span className="text-white">{formatMc(c.currentMc)}</span>
                    </td>
                    <td className="money-figure px-4 py-3.5 text-right font-mono font-medium text-white">
                      {c.currentMultiple}x
                    </td>
                    <td className="px-4 py-3.5">
                      {c.status === "DISQUALIFIED" ? (
                        <span className="inline-flex rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-[11px] text-red-400">
                          Forfeited
                        </span>
                      ) : c.status === "PAID" ? (
                        <span className="inline-flex rounded-full border border-[#22C55E]/30 bg-[#22C55E]/10 px-2.5 py-0.5 text-[11px] text-[#22C55E]">
                          Paid
                        </span>
                      ) : c.estimatedPayoutSol > 0 ? (
                        <span className="inline-flex rounded-full border border-[#22C55E]/30 bg-[#22C55E]/10 px-2.5 py-0.5 text-[11px] text-[#22C55E]">
                          Qualified
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-white/55">
                          Tracking
                        </span>
                      )}
                    </td>
                    <td className="money-figure px-5 py-3.5 text-right font-mono font-semibold">
                      {c.status === "PAID" && c.claimTx ? (
                        <a
                          href={`https://solscan.io/tx/${c.claimTx}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#22C55E] hover:underline"
                        >
                          +{formatSol(c.claimedSol)} ↗
                        </a>
                      ) : c.estimatedPayoutSol > 0 ? (
                        <span className="text-[#22C55E]">
                          +{formatSol(c.estimatedPayoutSol)}
                        </span>
                      ) : (
                        <span className="text-white/30">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )
        ) : leaderboard.length === 0 ? (
          <div className="px-6 py-16 text-center text-sm text-white/45">
            No callers ranked yet. Call a CallSplit coin on Pump.fun and hit 2x+ to
            appear on the leaderboard.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] text-xs text-white/40">
                  <th className="px-5 py-3.5 font-medium">#</th>
                  <th className="px-4 py-3.5 font-medium">Caller</th>
                  <th className="px-4 py-3.5 text-right font-medium">Best call</th>
                  <th className="px-4 py-3.5 text-right font-medium">Hit rate</th>
                  <th className="px-4 py-3.5 text-right font-medium">Calls</th>
                  <th className="px-5 py-3.5 text-right font-medium">Total earned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-[13px]">
                {leaderboard.map((leader, idx) => (
                  <tr
                    key={leader.wallet}
                    className="transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs text-white/35">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-white">{leader.handle}</div>
                      <div className="font-mono text-[11px] text-white/35">
                        {shortAddr(leader.wallet, 5)}
                      </div>
                    </td>
                    <td className="money-figure px-4 py-3.5 text-right font-mono text-white">
                      {leader.bestMultiple}x{" "}
                      <span className="text-xs text-white/40">
                        (${leader.bestTicker})
                      </span>
                    </td>
                    <td className="money-figure px-4 py-3.5 text-right font-mono text-white/65">
                      {Math.round(leader.hitRate * 100)}%
                    </td>
                    <td className="money-figure px-4 py-3.5 text-right font-mono text-white/65">
                      {leader.callsCount}
                    </td>
                    <td className="money-figure px-5 py-3.5 text-right font-mono font-semibold text-[#22C55E]">
                      {formatSol(leader.totalEarnedSol)}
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
