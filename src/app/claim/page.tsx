"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Share2 } from "lucide-react";
import { useWallet } from "@solana/wallet-adapter-react";
import bs58 from "bs58";
import { useActiveWallet } from "@/components/WalletContextProvider";
import { formatMc, formatSol, shortAddr } from "@/lib/format";
import type { NativeCallout } from "@/lib/types";

interface ClaimResponse {
  wallet: string;
  claimableSol: number;
  claimedSol: number;
  callouts: NativeCallout[];
}

export default function ClaimPage() {
  const { activeWallet, activeHandle, demoMode } = useActiveWallet();
  const { signMessage, connected } = useWallet();
  const [data, setData] = useState<ClaimResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [banner, setBanner] = useState("");
  const [flexCallout, setFlexCallout] = useState<NativeCallout | null>(null);
  const [copiedTweet, setCopiedTweet] = useState(false);

  const loadClaims = useCallback(async () => {
    if (!activeWallet) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/claim?wallet=${encodeURIComponent(activeWallet)}`);
      const json = await res.json();
      setData(json);
      if (!flexCallout && json.callouts?.length > 0) {
        const best = json.callouts.find((c: NativeCallout) => c.estimatedPayoutSol > 0);
        if (best) setFlexCallout(best);
      }
    } finally {
      setLoading(false);
    }
  }, [activeWallet, flexCallout]);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  const handleClaim = async (calloutId?: string) => {
    if (!activeWallet) return;
    setClaiming(true);
    setBanner("");
    try {
      let message: string | undefined;
      let signature: string | undefined;

      if (connected && signMessage) {
        message = `CLAIM $CALLSPLIT REWARDS\nWallet: ${activeWallet}\nTimestamp: ${Date.now()}`;
        const sigBytes = await signMessage(new TextEncoder().encode(message));
        signature = bs58.encode(sigBytes);
      }

      const res = await fetch("/api/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: activeWallet, calloutId, message, signature }),
      });
      const result = await res.json();
      if (!res.ok) {
        setBanner(result.error || "Claim failed");
        return;
      }
      if (result.claimedTotalSol > 0) {
        setBanner(
          `Claimed ${formatSol(result.claimedTotalSol)} · Tx ${shortAddr(
            result.txSignature,
            6
          )}`
        );
        await loadClaims();
      }
    } catch (err) {
      setBanner(err instanceof Error ? err.message : "Claim cancelled");
    } finally {
      setClaiming(false);
    }
  };

  const copyFlexTweet = (c: NativeCallout) => {
    const sol = c.claimed ? c.claimedSol : c.estimatedPayoutSol;
    const text = `just got paid ${formatSol(sol)} in pump.fun dev fees for calling $${
      c.coinTicker
    } at ${formatMc(c.entryMc)} (${c.peakMultiple}x) on $CALLSPLIT.\n\nno KOL upfronts. just call winners on pump.fun & split the dev fees every hour.`;
    navigator.clipboard.writeText(text);
    setCopiedTweet(true);
    setTimeout(() => setCopiedTweet(false), 1800);
  };

  return (
    <div className="space-y-8 pt-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Claim fees
          </h1>
          <p className="mt-1.5 text-sm text-white/45">
            Verify your wallet and claim SOL earned from hourly creator fee sweeps.
          </p>
        </div>

        {demoMode && activeWallet && (
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#171717] px-3.5 py-1.5 text-xs text-white/70">
            <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
            Preview wallet: <span className="font-medium text-white">{activeHandle}</span>{" "}
            <span className="font-mono text-white/40">({shortAddr(activeWallet, 4)})</span>
          </div>
        )}
      </div>

      {banner && (
        <div className="rounded-2xl border border-[#22C55E]/30 bg-[#22C55E]/10 px-5 py-3.5 text-sm font-medium text-[#22C55E]">
          {banner}
        </div>
      )}

      {!activeWallet ? (
        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] px-6 py-16 text-center">
          <p className="text-base font-medium text-white">
            Connect your Solana wallet to view claimable fees
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/45">
            Every verified 2x+ native Pump.fun callout splits the coin&apos;s creator fee
            pool on hourly settlement rounds.
          </p>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="h-60 animate-pulse rounded-2xl border border-white/[0.06] bg-[#171717] lg:col-span-7" />
          <div className="h-60 animate-pulse rounded-2xl border border-white/[0.06] bg-[#171717] lg:col-span-5" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Claimable Balance Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-[#171717] p-7 lg:col-span-7">
              <div>
                <div className="text-[13px] text-white/45">Available to claim</div>
                <div className="money-figure mt-2 text-5xl font-semibold tracking-tight text-white">
                  {formatSol(data?.claimableSol ?? 0)}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-[13px] text-white/45">
                  <span>
                    Lifetime claimed:{" "}
                    <span className="money-figure font-medium text-white">
                      {formatSol(data?.claimedSol ?? 0)}
                    </span>
                  </span>
                  <span>·</span>
                  <span>Settled every 1h</span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => handleClaim()}
                  disabled={claiming || !data || data.claimableSol <= 0}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-white px-7 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {claiming ? "Settling on-chain..." : "Claim all SOL"}
                </button>
                <Link
                  href="/explore"
                  className="inline-flex h-11 items-center justify-center rounded-full border border-white/[0.12] px-5 text-sm font-medium text-white transition-colors hover:bg-white/[0.06]"
                >
                  Explore coins
                </Link>
              </div>
            </div>

            {/* Shareable Payout Receipt Card */}
            {flexCallout ? (
              <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#171717] p-6 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-3 text-xs text-white/45">
                    <span>Payout receipt</span>
                    <span className="inline-flex items-center gap-1.5 text-white/70">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                      5m TWAP verified
                    </span>
                  </div>

                  <div className="mt-5 flex items-baseline justify-between">
                    <div>
                      <div className="text-2xl font-semibold tracking-tight text-white">
                        ${flexCallout.coinTicker}
                      </div>
                      <div className="mt-0.5 text-xs text-white/45">
                        {flexCallout.callerHandle} · Entry{" "}
                        <span className="money-figure">{formatMc(flexCallout.entryMc)}</span>
                      </div>
                    </div>
                    <div className="money-figure font-mono text-2xl font-semibold text-[#22C55E]">
                      {flexCallout.peakMultiple}x
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4">
                    <div className="text-[11px] text-white/40">Creator fees earned</div>
                    <div className="money-figure mt-1 text-3xl font-semibold text-white">
                      {formatSol(
                        flexCallout.claimed
                          ? flexCallout.claimedSol
                          : flexCallout.estimatedPayoutSol
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => copyFlexTweet(flexCallout)}
                  className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-white/[0.12] text-[13px] font-medium text-white transition-colors hover:bg-white/[0.06]"
                >
                  {copiedTweet ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#22C55E]" /> Copied for X
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" /> Share receipt on X
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="flex flex-col justify-center rounded-2xl border border-white/[0.06] bg-[#171717] p-6 text-center lg:col-span-5">
                <p className="text-sm font-medium text-white">No payout receipt yet</p>
                <p className="mt-1.5 text-xs text-white/45">
                  Call a coin natively on Pump.fun and hit 2x+ to generate a verified
                  payout receipt.
                </p>
              </div>
            )}
          </div>

          {/* Wallet Callouts List */}
          <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717]">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
              <h2 className="text-sm font-medium text-white">
                Your callouts ({data?.callouts.length ?? 0})
              </h2>
              <span className="text-xs text-white/40">Select a row to preview receipt</span>
            </div>

            {(data?.callouts ?? []).length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-white/45">
                No native Pump.fun callouts found for this wallet yet.
              </div>
            ) : (
              <div className="divide-y divide-white/[0.05]">
                {(data?.callouts ?? []).map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setFlexCallout(c)}
                    className="flex cursor-pointer flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-white/[0.03] sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/coin/${c.mint}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-sm font-medium text-white hover:underline"
                        >
                          {c.coinName}
                          <ArrowUpRight className="h-3.5 w-3.5 text-white/40" />
                        </Link>
                        <span className="font-mono text-xs text-white/40">
                          ${c.coinTicker}
                        </span>
                      </div>
                      <div className="money-figure mt-0.5 text-xs text-white/45">
                        Entry {formatMc(c.entryMc)} → {formatMc(c.currentMc)} · Peak{" "}
                        <span className="font-mono text-white/75">{c.peakMultiple}x</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="money-figure text-sm font-semibold text-[#22C55E]">
                          {formatSol(c.claimed ? c.claimedSol : c.estimatedPayoutSol)}
                        </div>
                        <div className="text-[11px] text-white/40">
                          {c.claimed
                            ? "Claimed"
                            : c.estimatedPayoutSol > 0
                              ? "Ready to claim"
                              : "Tracking"}
                        </div>
                      </div>

                      {!c.claimed && c.estimatedPayoutSol > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleClaim(c.id);
                          }}
                          disabled={claiming}
                          className="inline-flex h-8 items-center justify-center rounded-full bg-white px-4 text-xs font-medium text-[#0A0A0A] transition-colors hover:bg-neutral-200 disabled:opacity-40"
                        >
                          Claim
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
