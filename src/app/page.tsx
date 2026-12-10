"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatCountdown, formatMc, formatSol, timeAgo } from "@/lib/format";
import type { CoinWithStats } from "@/components/CoinCard";
import type { FlywheelStats, NativeCallout } from "@/lib/types";

const HERO_WORDS = ["Route", "creator", "fees", "to", "2x+", "callers"];

export default function HomePage() {
  const [coins, setCoins] = useState<CoinWithStats[]>([]);
  const [callouts, setCallouts] = useState<NativeCallout[]>([]);
  const [flywheel, setFlywheel] = useState<FlywheelStats | null>(null);
  const [countdown, setCountdown] = useState("--:--:--");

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

  // Build miniature card columns for Tile 1 (Explore panning field)
  const sampleCoins =
    coins.length > 0
      ? [...coins, ...coins, ...coins].slice(0, 8)
      : [
          {
            mint: "1",
            name: "Callout Alpha",
            ticker: "ALPHA",
            marketCap: 412000,
            totalFeePoolSol: 24.5,
            topMultiple: 6.2,
            qualified5xCount: 4,
            createdAt: new Date(Date.now() - 18 * 60000).toISOString(),
            imageUrl: "",
          },
          {
            mint: "2",
            name: "Trench Signal",
            ticker: "SIGNAL",
            marketCap: 185000,
            totalFeePoolSol: 14.2,
            topMultiple: 3.4,
            qualified5xCount: 2,
            createdAt: new Date(Date.now() - 11 * 60000).toISOString(),
            imageUrl: "",
          },
          {
            mint: "3",
            name: "Solana Runner",
            ticker: "RUNNER",
            marketCap: 890000,
            totalFeePoolSol: 41.8,
            topMultiple: 11.4,
            qualified5xCount: 9,
            createdAt: new Date(Date.now() - 32 * 60000).toISOString(),
            imageUrl: "",
          },
          {
            mint: "4",
            name: "Bonding Vault",
            ticker: "VAULT",
            marketCap: 96000,
            totalFeePoolSol: 8.6,
            topMultiple: 2.3,
            qualified5xCount: 1,
            createdAt: new Date(Date.now() - 6 * 60000).toISOString(),
            imageUrl: "",
          },
        ];

  const feedRows =
    callouts.length > 0
      ? [...callouts, ...callouts]
      : [
          {
            id: "s1",
            callerHandle: "@ansem",
            coinTicker: "ALPHA",
            currentMultiple: 6.4,
            estimatedPayoutSol: 4.82,
            status: "QUALIFIED",
          },
          {
            id: "s2",
            callerHandle: "@gake",
            coinTicker: "RUNNER",
            currentMultiple: 11.2,
            estimatedPayoutSol: 9.15,
            status: "PAID",
          },
          {
            id: "s3",
            callerHandle: "@cupsey",
            coinTicker: "SIGNAL",
            currentMultiple: 3.1,
            estimatedPayoutSol: 1.94,
            status: "QUALIFIED",
          },
          {
            id: "s4",
            callerHandle: "@pow",
            coinTicker: "VAULT",
            currentMultiple: 5.5,
            estimatedPayoutSol: 3.4,
            status: "QUALIFIED",
          },
        ];

  return (
    <div className="pt-8 sm:pt-12">
      {/* ===================================================================
          BAND 1 — EXACT USEPAID CENTERED EDITORIAL HERO
         =================================================================== */}
      <section className="mx-auto mb-12 max-w-5xl text-center sm:mb-20">
        <h1 className="font-display text-4xl font-medium leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
          {HERO_WORDS.map((word, idx) => (
            <React.Fragment key={word}>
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
          Callsplit routes each Pump.fun coin&apos;s creator fees to verified 2x+
          callers every hour. Unqualified fees automatically buy back &amp; burn
          $CALLOUT.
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
      </section>

      {/* ===================================================================
          BAND 2 — EXACT USEPAID 5-TILE BENTO GRID (3+3, 2+2+2, h-[280px])
         =================================================================== */}
      <section className="grid gap-3 sm:grid-cols-6">
        {/* TILE 1: EXPLORE (col-span-3) — Diagonally Panning Mini Token Cards */}
        <Link
          href="/explore"
          className="group/card relative isolate flex aspect-[4/3] flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717] transition-all hover:border-white/20 hover:shadow-lg hover:shadow-white/[0.03] sm:col-span-3 sm:aspect-auto sm:h-[280px]"
        >
          <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="animate-diag-pan absolute left-0 top-0 flex gap-3 p-3">
              {[0, 1, 2].map((col) => (
                <div
                  key={col}
                  className="flex flex-col gap-3"
                  style={{ marginTop: col === 1 ? "36px" : "0px" }}
                >
                  {sampleCoins.slice(col * 2, col * 2 + 2).map((c, idx) => {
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
              ))}
            </div>
          </div>

          {/* Hover Sheen + Bottom Scrim + Label */}
          <TileOverlay label="Explore" />
        </Link>

        {/* TILE 2: CLAIM FEES / PAYOUTS (col-span-3) — Live Scrolling Payout Rows */}
        <Link
          href="/claim"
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
              <div className="h-[185px] overflow-hidden">
                <div className="animate-feed-scroll divide-y divide-white/[0.05]">
                  {feedRows.map((row, idx) => (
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
                        +{formatSol(row.estimatedPayoutSol || 1.25)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <TileOverlay label="Claim Fees" />
        </Link>

        {/* TILE 3: FLYWHEEL / ANALYTICS (col-span-2) — Clean Fee Curve Widget */}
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
                    {flywheel
                      ? formatSol(
                          flywheel.totalSolPaidToCallers +
                            flywheel.totalSolSweptToBuyback
                        )
                      : "142.8 SOL"}
                  </div>
                </div>
                <div className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#141414] p-0.5 text-[10px]">
                  <span className="rounded-full bg-white px-2 py-0.5 font-medium text-[#0A0A0A]">
                    1D
                  </span>
                  <span className="px-1.5 text-white/40">30D</span>
                  <span className="px-1.5 text-white/40">All</span>
                </div>
              </div>

              <svg
                viewBox="0 0 280 90"
                className="h-24 w-full overflow-visible"
                fill="none"
              >
                <defs>
                  <linearGradient id="fwGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 72 C35 68, 52 54, 88 58 C122 62, 145 36, 185 30 C220 25, 248 16, 280 8 L280 90 L0 90 Z"
                  fill="url(#fwGrad)"
                />
                <path
                  d="M0 72 C35 68, 52 54, 88 58 C122 62, 145 36, 185 30 C220 25, 248 16, 280 8"
                  stroke="#ffffff"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>

              <div className="flex items-center justify-between text-[10px] text-white/40">
                <span>Next 1h sweep</span>
                <span className="font-mono text-white/75">{countdown}</span>
              </div>
            </div>
          </div>

          <TileOverlay label="Flywheel" />
        </Link>

        {/* TILE 4: LAUNCH (col-span-2) — Token Setup Preview */}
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
                    Verified 2x+ Callers
                  </span>
                  <span className="font-mono text-[11px] text-[#22C55E]">
                    80%
                  </span>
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
                <span className="text-[11px] text-white/45">
                  Ready to launch
                </span>
                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#0A0A0A]">
                  Launch
                </span>
              </div>
            </div>
          </div>

          <TileOverlay label="Launch" />
        </Link>

        {/* TILE 5: DOCS (col-span-2) — Technical Protocol Spec Preview */}
        <Link
          href="/protocol"
          className="group/card relative isolate flex aspect-[4/3] flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717] transition-all hover:border-white/20 hover:shadow-lg hover:shadow-white/[0.03] sm:col-span-2 sm:aspect-auto sm:h-[280px]"
        >
          <div className="absolute inset-0 p-5" aria-hidden="true">
            <div className="flex h-[205px] flex-col gap-2.5 overflow-hidden rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4 font-mono text-[11px]">
              <div className="flex items-center justify-between text-[10px] text-white/35">
                <span>PROTOCOL SPEC</span>
                <span>V2</span>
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
                  <span className="text-[#22C55E]">burn($CALLOUT)</span>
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
    </div>
  );
}

function TileOverlay({ label }: { label: string }) {
  return (
    <>
      {/* Subtle bottom scrim */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-[#171717] via-[#171717]/85 to-transparent" />
      {/* Hover diagonal sheen */}
      <div
        className="pointer-events-none absolute inset-0 z-10 -translate-x-full transition-transform duration-700 group-hover/card:translate-x-full"
        style={{
          backgroundImage:
            "linear-gradient(120deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 40%, rgba(255,255,255,0.05) 48%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0.05) 52%, rgba(0,0,0,0) 60%, rgba(0,0,0,0) 100%)",
        }}
      />
      {/* Bottom label + Open → */}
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
