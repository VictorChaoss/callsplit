"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { formatCountdown, formatMc, formatSol, timeAgo } from "@/lib/format";
import { PLATFORM_TOKEN } from "@/lib/pump/constants";
import type { CoinWithStats } from "@/components/CoinCard";
import type { FlywheelStats, NativeCallout } from "@/lib/types";

const HERO_WORDS = ["Reward", "every", "caller", "like", "a", "KOL"];

export default function HomePage() {
  const [coins, setCoins] = useState<CoinWithStats[]>([]);
  const [callouts, setCallouts] = useState<NativeCallout[]>([]);
  const [flywheel, setFlywheel] = useState<FlywheelStats | null>(null);
  const [countdown, setCountdown] = useState("--:--:--");
  const [copiedCa, setCopiedCa] = useState(false);

  const handleCopyCa = () => {
    if (!PLATFORM_TOKEN.MINT) return;
    navigator.clipboard.writeText(PLATFORM_TOKEN.MINT);
    setCopiedCa(true);
    setTimeout(() => setCopiedCa(false), 1500);
  };

  useEffect(() => {
    Promise.all([
      fetch("/api/coins").then((r) => r.json()),
      fetch("/api/callouts").then((r) => r.json()),
      fetch("/api/flywheel").then((r) => r.json()),
    ])
      .then(([coinsData, calloutsData, fwData]) => {
        setCoins(coinsData.coins ?? []);
        setCallouts(calloutsData.callouts ?? []);
        setFlywheel(fwData);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!flywheel?.nextSettlementAt) return;
    const tick = () => setCountdown(formatCountdown(flywheel.nextSettlementAt));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [flywheel?.nextSettlementAt]);

  const totalRoutedSol = flywheel
    ? flywheel.totalSolPaidToCallers + flywheel.totalSolSweptToBuyback
    : 0;

  return (
    <div className="space-y-12 pt-8 sm:pt-12">
      {/* ===================================================================
          BAND 1 — CENTERED EDITORIAL HERO
         =================================================================== */}
      <section className="mx-auto max-w-5xl text-center sm:mb-4">
        <h1 className="font-display text-4xl font-medium leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
          {HERO_WORDS.map((word, idx) => (
            <React.Fragment key={`${word}-${idx}`}>
              <span
                className="animate-fade-slide-up inline-block"
                style={{ animationDelay: `${(idx * 0.045).toFixed(3)}s` }}
              >
                {word}
              </span>
              {idx < HERO_WORDS.length - 1 ? " " : ""}
            </React.Fragment>
          ))}
        </h1>

        <p
          className="animate-card-in mx-auto mt-5 max-w-2xl text-balance text-lg leading-relaxed text-white/45"
          style={{ animationDelay: "260ms" }}
        >
          CallSplit adds a native reward layer on Pump.fun so every milestone
          caller gets paid based on the size of their multiplier—not their
          follower count.
        </p>

        <div
          className="animate-card-in mt-9 flex flex-wrap justify-center gap-3"
          style={{ animationDelay: "330ms" }}
        >
          <Link
            href="/claim"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-neutral-200"
          >
            Claim fees
          </Link>
          <Link
            href="/launch"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/[0.1] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#171717]"
          >
            Launch
          </Link>
        </div>

        <div
          className="animate-card-in mt-5 flex justify-center"
          style={{ animationDelay: "380ms" }}
        >
          {PLATFORM_TOKEN.MINT ? (
            <button
              type="button"
              onClick={handleCopyCa}
              title="Copy $CALLSPLIT Contract Address"
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#171717] px-3.5 py-1.5 text-xs transition-colors hover:border-white/20"
            >
              <span className="font-medium text-white/50">$CALLSPLIT CA</span>
              <span className="font-mono text-white/85">
                {PLATFORM_TOKEN.MINT}
              </span>
              {copiedCa ? (
                <Check className="h-3.5 w-3.5 text-[#22C55E]" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-white/40" />
              )}
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#171717]/80 px-3.5 py-1.5 text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
              <span className="font-medium text-white/50">$CALLSPLIT CA</span>
              <span className="font-mono text-white/35">Launching soon</span>
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================
          BAND 2 — 5-TILE INTERACTIVE BENTO GRID (ZERO FAKE DATA)
         =================================================================== */}
      <section className="grid gap-3 sm:grid-cols-6">
        {/* TILE 1: EXPLORE (col-span-3) */}
        <Link
          href="/explore"
          className="group/card relative isolate flex aspect-[4/3] flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717] transition-all hover:border-white/20 hover:shadow-lg hover:shadow-white/[0.03] sm:col-span-3 sm:aspect-auto sm:h-[280px]"
        >
          <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
            {coins.length > 0 ? (
              <div className="animate-diag-pan absolute left-0 top-0 flex gap-3 p-3">
                {[0, 1, 2].map((col) => {
                  const repeated = [...coins, ...coins, ...coins];
                  return (
                    <div
                      key={col}
                      className="flex flex-col gap-3"
                      style={{ marginTop: col === 1 ? "36px" : "0px" }}
                    >
                      {repeated.slice(col * 2, col * 2 + 2).map((c, idx) => {
                        const hasImg =
                          c.imageUrl &&
                          !c.imageUrl.includes("api.dicebear.com") &&
                          c.imageUrl.startsWith("http");
                        return (
                          <div
                            key={`${col}-${idx}`}
                            className="flex h-[220px] w-[184px] flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0A0A0A]"
                          >
                            <div className="p-2 pb-0">
                              <div className="relative h-[126px] w-full overflow-hidden rounded-xl bg-[#141414]">
                                {hasImg ? (
                                  <img
                                    src={c.imageUrl}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-white/[0.06] to-transparent font-mono text-lg font-semibold text-white/25">
                                    ${c.ticker.slice(0, 5)}
                                  </div>
                                )}
                                <span className="money-figure absolute right-2 top-2 rounded-full border border-white/[0.08] bg-[#0A0A0A]/90 px-2 py-0.5 text-[10px] text-white/60">
                                  {timeAgo(c.createdAt)}
                                </span>
                                <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#0A0A0A]/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                                  {c.topMultiple > 0 ? `${c.topMultiple}x` : "Live"}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col gap-1 p-3">
                              <div className="flex items-baseline gap-1.5">
                                <span className="truncate text-[12px] font-medium text-white">
                                  {c.name}
                                </span>
                                <span className="shrink-0 font-mono text-[10px] text-white/40">
                                  {c.ticker}
                                </span>
                              </div>
                              <div className="flex items-baseline gap-3">
                                <span className="money-figure text-[13px] font-semibold text-white">
                                  {formatMc(c.marketCap)}{" "}
                                  <span className="text-[10px] font-normal text-white/35">
                                    MC
                                  </span>
                                </span>
                                <span className="money-figure text-[13px] font-semibold text-white">
                                  {formatSol(Number((c.totalFeePoolSol * 0.8).toFixed(1)))}{" "}
                                  <span className="text-[10px] font-normal text-white/35">
                                    Pool
                                  </span>
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex h-full flex-col justify-between p-5 pb-14">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { tier: "2x+ Milestone", mult: "1.0× share" },
                    { tier: "5x+ Milestone", mult: "2.5× share" },
                  ].map((item) => (
                    <div
                      key={item.tier}
                      className="rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4"
                    >
                      <div className="text-[11px] text-white/40">{item.tier}</div>
                      <div className="mt-2 font-mono text-base font-semibold text-white">
                        {item.mult}
                      </div>
                      <div className="mt-1 text-[11px] text-white/30">
                        5m TWAP verified
                      </div>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-dashed border-white/[0.08] bg-[#0A0A0A]/60 px-4 py-3 text-xs text-white/40">
                  Live Pump.fun launches appear here in real time as coins deploy on
                  CallSplit.
                </div>
              </div>
            )}
          </div>

          <TileOverlay label="Explore" />
        </Link>

        {/* TILE 2: PAYMENTS (col-span-3) */}
        <Link
          href="/payments"
          className="group/card relative isolate flex aspect-[4/3] flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717] transition-all hover:border-white/20 hover:shadow-lg hover:shadow-white/[0.03] sm:col-span-3 sm:aspect-auto sm:h-[280px]"
        >
          <div className="absolute inset-0 overflow-hidden p-5" aria-hidden="true">
            <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-[#0A0A0A]">
              <div className="grid grid-cols-4 border-b border-white/[0.06] px-4 py-2 text-[11px] font-medium text-white/35">
                <span>Caller</span>
                <span>Coin</span>
                <span className="text-right">Call</span>
                <span className="text-right">Fees</span>
              </div>
              {callouts.length > 0 ? (
                <div className="h-[185px] overflow-hidden">
                  <div className="animate-feed-scroll divide-y divide-white/[0.05]">
                    {[...callouts, ...callouts].map((row, idx) => (
                      <div
                        key={`${row.id}-${idx}`}
                        className="grid grid-cols-4 items-center px-4 py-2.5 text-[12px]"
                      >
                        <span className="truncate font-medium text-white">
                          {row.callerHandle}
                        </span>
                        <span className="font-mono text-[11px] text-white/45">
                          ${row.coinTicker}
                        </span>
                        <span className="money-figure text-right font-mono text-[11px] text-white/80">
                          {row.currentMultiple}x
                        </span>
                        <span className="money-figure text-right font-mono text-[12px] font-semibold text-[#22C55E]">
                          +{formatSol(row.estimatedPayoutSol)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex h-[170px] flex-col items-center justify-center px-6 text-center">
                  <div className="text-xs font-medium text-white/70">
                    No payouts settled yet
                  </div>
                  <div className="mt-1 max-w-xs text-[11px] text-white/35">
                    Verified 2x+ Pump.fun callout payouts stream here automatically on
                    every 1-hour sweep.
                  </div>
                </div>
              )}
            </div>
          </div>

          <TileOverlay label="Payments" />
        </Link>

        {/* TILE 3: FLYWHEEL (col-span-2) */}
        <Link
          href="/flywheel"
          className="group/card relative isolate flex aspect-[4/3] flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717] transition-all hover:border-white/20 hover:shadow-lg hover:shadow-white/[0.03] sm:col-span-2 sm:aspect-auto sm:h-[280px]"
        >
          <div className="absolute inset-0 p-5" aria-hidden="true">
            <div className="flex h-[205px] flex-col justify-between rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] text-white/40">Fees routed</div>
                  <div className="money-figure mt-1 text-xl font-semibold text-white">
                    {formatSol(totalRoutedSol)}
                  </div>
                </div>
                <span className="rounded-full border border-white/[0.08] bg-[#141414] px-2.5 py-0.5 font-mono text-[10px] text-white/60">
                  1h sweep
                </span>
              </div>

              <div className="space-y-2 border-y border-white/[0.05] py-3 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-white/40">Paid to callers</span>
                  <span className="money-figure font-mono text-white">
                    {formatSol(flywheel?.totalSolPaidToCallers ?? 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/40">Swept to burn</span>
                  <span className="money-figure font-mono text-white">
                    {formatSol(flywheel?.totalSolSweptToBuyback ?? 0)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-white/40">
                <span>Next 1h sweep</span>
                <span className="font-mono text-white/75">{countdown}</span>
              </div>
            </div>
          </div>

          <TileOverlay label="Flywheel" />
        </Link>

        {/* TILE 4: LAUNCH (col-span-2) */}
        <Link
          href="/launch"
          className="group/card relative isolate flex aspect-[4/3] flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717] transition-all hover:border-white/20 hover:shadow-lg hover:shadow-white/[0.03] sm:col-span-2 sm:aspect-auto sm:h-[280px]"
        >
          <div className="absolute inset-0 p-5" aria-hidden="true">
            <div className="flex h-[205px] flex-col justify-between rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4">
              <div className="space-y-2.5">
                <div className="text-[11px] text-white/40">Fees route to</div>
                <div className="flex items-center justify-between rounded-full border border-white/[0.08] bg-[#141414] px-3 py-1.5">
                  <span className="text-[12px] font-medium text-white">
                    Milestone Callers
                  </span>
                  <span className="font-mono text-[11px] text-[#22C55E]">80%</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-0.5 text-center font-mono text-[10px]">
                  <div className="rounded-lg border border-white/[0.06] bg-[#141414] py-1.5 text-white/70">
                    2x+ · 1×
                  </div>
                  <div className="rounded-lg border border-white/[0.06] bg-[#141414] py-1.5 text-white/85">
                    5x+ · 2.5×
                  </div>
                  <div className="rounded-lg border border-white/[0.12] bg-[#1C1C1C] py-1.5 font-semibold text-white">
                    10x+ · 4×
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.06] pt-3">
                <span className="text-[11px] text-white/45">Ready to launch</span>
                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#0A0A0A]">
                  Launch
                </span>
              </div>
            </div>
          </div>

          <TileOverlay label="Launch" />
        </Link>

        {/* TILE 5: DOCS (col-span-2) */}
        <Link
          href="/protocol"
          className="group/card relative isolate flex aspect-[4/3] flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717] transition-all hover:border-white/20 hover:shadow-lg hover:shadow-white/[0.03] sm:col-span-2 sm:aspect-auto sm:h-[280px]"
        >
          <div className="absolute inset-0 p-5" aria-hidden="true">
            <div className="flex h-[205px] flex-col gap-2.5 overflow-hidden rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4 font-mono text-[11px]">
              <div className="flex items-center justify-between text-[10px] text-white/35">
                <span>PROTOCOL SPEC</span>
                <span>1H SWEEPS</span>
              </div>

              <div className="divide-y divide-white/[0.06] rounded-lg border border-white/[0.06] bg-[#111111]">
                <div className="flex items-center justify-between px-2.5 py-1.5">
                  <span className="text-white/45">twap_window</span>
                  <span className="text-white">300s (5m)</span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-1.5">
                  <span className="text-white/45">no_dump_guard</span>
                  <span className="text-white">900s (15m)</span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-1.5">
                  <span className="text-white/45">caller_share</span>
                  <span className="text-white">8000 bps</span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-1.5">
                  <span className="text-white/45">fallback_sink</span>
                  <span className="text-[#22C55E]">burn($CALLSPLIT)</span>
                </div>
              </div>

              <p className="line-clamp-2 font-sans text-[11px] leading-snug text-white/40">
                Settlement verifies native Pump.fun callouts via 5m TWAP before
                distributing creator vault SOL.
              </p>
            </div>
          </div>

          <TileOverlay label="Docs" />
        </Link>
      </section>

      {/* ===================================================================
          BAND 3 — WHY CALLSPLIT (THE THESIS)
         =================================================================== */}
      <section className="rounded-2xl border border-white/[0.06] bg-[#171717] p-7 sm:p-10">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-white/45">Why CallSplit</div>
          <h2 className="font-display mt-2 text-2xl font-medium leading-tight tracking-tight text-white sm:text-3xl">
            KOLs and big accounts always win. CallSplit is here to fill the gap.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-white/50">
            CallSplit adds a native reward layer on top of Pump.fun so everyday
            traders making real callouts get rewarded equally like KOLs. No upfront
            deals, no follower gatekeeping—every milestone caller earns a share of
            creator fees based purely on the size of their multiplier.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/[0.06] pt-7 md:grid-cols-3">
          <div className="rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-5">
            <div className="text-xs font-medium text-white/40">01 · The problem</div>
            <div className="mt-2 text-sm font-medium text-white">
              Big accounts take all the upside
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/45">
              On Pump.fun today, KOLs and large accounts get paid upfront while
              early community callers who actually spot winners earn nothing.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-5">
            <div className="text-xs font-medium text-white/40">02 · The layer</div>
            <div className="mt-2 text-sm font-medium text-white">
              Native Pump.fun reward routing
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/45">
              Coins launched through CallSplit route 80% of creator fees into a
              shared caller pool—settled automatically every 1 hour with 5m TWAP
              verification.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-5">
            <div className="text-xs font-medium text-white/40">03 · The split</div>
            <div className="mt-2 text-sm font-medium text-white">
              Rewarded by multiplier size
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/45">
              A 50-follower caller earns the exact same rate as a 100K KOL. Every
              milestone scales your share: 2x+ (1×), 5x+ (2.5×), and 10x+ (4×).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function TileOverlay({ label }: { label: string }) {
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-[#171717] via-[#171717]/85 to-transparent" />
      <div
        className="pointer-events-none absolute inset-0 z-10 -translate-x-full transition-transform duration-700 group-hover/card:translate-x-full"
        style={{
          backgroundImage:
            "linear-gradient(120deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 40%, rgba(255,255,255,0.05) 48%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0.05) 52%, rgba(0,0,0,0) 60%, rgba(0,0,0,0) 100%)",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-4 pb-4 pt-6">
        <span className="text-sm font-medium text-white/70 transition-colors group-hover/card:text-white">
          {label}
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-white/50 transition-all duration-300 group-hover/card:translate-x-0.5 group-hover/card:text-white">
          Open <span aria-hidden="true">→</span>
        </span>
      </div>
    </>
  );
}
