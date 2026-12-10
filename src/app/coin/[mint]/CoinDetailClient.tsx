"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, Copy } from "lucide-react";
import { CoinChart } from "@/components/CoinChart";
import { TokenAvatar } from "@/components/TokenAvatar";
import { formatCountdown, formatMc, formatSol, shortAddr, timeAgo } from "@/lib/format";
import type { Coin, NativeCallout } from "@/lib/types";
import type { RoundPayoutMode } from "@/lib/pump/fees-engine";

export interface CoinDetailData {
  coin: Coin;
  callouts: NativeCallout[];
  distribution: {
    payoutMode: RoundPayoutMode;
    requiredMultiple: number;
    totalPoolSol: number;
    callerPoolSol: number;
    devShareSol: number;
    platformShareSol: number;
    buybackSol: number;
  };
}

export function CoinDetailClient({
  mint,
  initialData,
}: {
  mint: string;
  initialData: CoinDetailData | null;
}) {
  const [data] = useState<CoinDetailData | null>(initialData);
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState("--:--:--");

  useEffect(() => {
    if (!data?.coin.roundEndsAt) return;
    const tick = () => setCountdown(formatCountdown(data.coin.roundEndsAt));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [data?.coin.roundEndsAt]);

  const copyCa = () => {
    if (!mint) return;
    navigator.clipboard.writeText(mint);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (!data) {
    return (
      <div className="pt-8">
        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-14 text-center">
          <p className="text-sm text-white/55">Coin not found.</p>
          <Link
            href="/explore"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.06]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const { coin, callouts, distribution } = data;
  const isPaying = distribution.payoutMode !== "BUYBACK_CALLOUT";

  const modeLabel =
    distribution.payoutMode === "HIGH_MC_2X"
      ? "2x+ caller pool active"
      : distribution.payoutMode === "PRIMARY_5X"
        ? "5x+ boost active"
        : distribution.payoutMode === "WATERFALL_2X"
          ? "2x+ fallback active"
          : "0 qualified · routes to $CALLSPLIT burn";

  return (
    <div className="space-y-6 pt-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-white/50 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Explore
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={copyCa}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-white/[0.12] px-3.5 font-mono text-xs text-white/80 transition-colors hover:bg-[#171717] hover:text-white"
            title="Copy Contract Address"
          >
            <span>{shortAddr(coin.mint, 6)}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#22C55E]" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-white/45" />
            )}
          </button>

          <a
            href={`https://pump.fun/coin/${coin.mint}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-medium text-[#0A0A0A] transition-colors hover:bg-neutral-200"
          >
            Call on Pump.fun <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Coin Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="flex items-start gap-4">
          <TokenAvatar ticker={coin.ticker} imageUrl={coin.imageUrl} size="lg" />
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#171717] px-2.5 py-0.5 text-[11px] font-medium text-white/75">
              {isPaying && <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />}
              {modeLabel}
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <h1 className="font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">
                {coin.name}
              </h1>
              <span className="font-mono text-base text-white/45">${coin.ticker}</span>
            </div>
            {coin.description && (
              <p className="mt-1.5 max-w-2xl text-sm text-white/50">
                {coin.description}
              </p>
            )}
          </div>
        </div>

        <div className="font-mono text-xs text-white/40">
          Creator <span className="text-white/80">{shortAddr(coin.creatorWallet, 4)}</span> ·
          Vault <span className="text-white/80">{shortAddr(coin.vaultAddress, 4)}</span>
        </div>
      </div>

      {/* 4-Tile Bento Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
          <div className="text-xs text-white/45">Market cap</div>
          <div className="money-figure mt-1.5 text-2xl font-semibold text-white">
            {formatMc(coin.marketCap)}
          </div>
          <div className="mt-1 text-xs text-white/35">
            {coin.phase === "PUMPSWAP"
              ? "PumpSwap graduated"
              : `Bonding curve ${coin.bondingCurveProgress}%`}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
          <div className="text-xs text-white/45">
            {isPaying ? "Caller vault" : "Buyback sweep"}
          </div>
          <div className="money-figure mt-1.5 text-2xl font-semibold text-[#22C55E]">
            {formatSol(isPaying ? distribution.callerPoolSol : distribution.buybackSol)}
          </div>
          <div className="mt-1 text-xs text-white/35">
            Curve {formatSol(coin.bondingCurveFeesSol)} · Swap{" "}
            {formatSol(coin.pumpSwapFeesSol)}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
          <div className="text-xs text-white/45">24h volume</div>
          <div className="money-figure mt-1.5 text-2xl font-semibold text-white">
            {formatMc(coin.volume24h)}
          </div>
          <div className="mt-1 text-xs text-white/35">
            {coin.holders.toLocaleString()} holders · Paid{" "}
            {formatSol(coin.lifetimeFeesPaidSol)}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
          <div className="text-xs text-white/45">Round #{coin.roundNumber} (1h)</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-white">
            {countdown}
          </div>
          <div className="mt-1 text-xs text-white/35">
            10% dev ({formatSol(distribution.devShareSol)}) · 10% protocol
          </div>
        </div>
      </div>

      {/* Live Chart */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717]">
        <CoinChart
          ticker={coin.ticker}
          currentMc={coin.marketCap}
          requiredMultiple={distribution.requiredMultiple}
          callouts={callouts}
        />
      </div>

      {/* Native Callouts Table */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-5 py-4">
          <h2 className="text-sm font-medium text-white">
            Native Pump.fun callouts ({callouts.length})
          </h2>
          <span className="text-xs text-white/40">
            5m TWAP · 15m no-dump · 1h sweeps
          </span>
        </div>

        {callouts.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-white/45">
            No native Pump.fun callouts detected yet. Call ${coin.ticker} on Pump.fun and
            hit 2x+ to split the hourly creator fees.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] text-xs text-white/40">
                  <th className="px-5 py-3 font-medium">Caller</th>
                  <th className="px-4 py-3 font-medium">Entry MC</th>
                  <th className="px-4 py-3 font-medium">Multiple</th>
                  <th className="px-4 py-3 font-medium">Hit rate</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Est. payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-[13px]">
                {callouts.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-white/[0.03]">
                    <td className="px-5 py-4">
                      <div className="font-medium text-white">{c.callerHandle}</div>
                      <div className="mt-0.5 font-mono text-[11px] text-white/35">
                        {shortAddr(c.callerWallet, 4)} · {timeAgo(c.createdAt)}
                      </div>
                      {c.thesis && (
                        <p className="mt-1 max-w-sm truncate text-xs text-white/45">
                          &ldquo;{c.thesis}&rdquo;
                        </p>
                      )}
                    </td>
                    <td className="money-figure px-4 py-4 font-mono text-white">
                      {formatMc(c.entryMc)}
                    </td>
                    <td className="px-4 py-4 font-mono">
                      <span
                        className={
                          c.status === "DISQUALIFIED"
                            ? "text-white/35 line-through"
                            : c.estimatedPayoutSol > 0
                              ? "font-semibold text-[#22C55E]"
                              : "text-white"
                        }
                      >
                        {c.currentMultiple}x
                      </span>
                      <div className="text-[11px] text-white/35">
                        Peak {c.peakMultiple}x
                      </div>
                    </td>
                    <td className="money-figure px-4 py-4 font-mono text-white/60">
                      {Math.round(c.callerHitRate * 100)}%
                    </td>
                    <td className="px-4 py-4">
                      {c.status === "DISQUALIFIED" ? (
                        <span className="inline-flex rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-medium text-red-400">
                          Forfeited
                        </span>
                      ) : c.status === "PAID" ? (
                        <span className="inline-flex rounded-full border border-[#22C55E]/30 bg-[#22C55E]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#22C55E]">
                          Paid
                        </span>
                      ) : c.estimatedPayoutSol > 0 ? (
                        <span className="inline-flex rounded-full border border-[#22C55E]/30 bg-[#22C55E]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#22C55E]">
                          Qualified
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-white/55">
                          Tracking
                        </span>
                      )}
                    </td>
                    <td className="money-figure px-5 py-4 text-right font-mono font-semibold">
                      <span
                        className={
                          c.estimatedPayoutSol > 0 ? "text-[#22C55E]" : "text-white/40"
                        }
                      >
                        {c.status === "PAID"
                          ? formatSol(c.claimedSol)
                          : c.estimatedPayoutSol > 0
                            ? formatSol(c.estimatedPayoutSol)
                            : "—"}
                      </span>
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
