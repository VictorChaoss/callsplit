"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LayoutGrid, List, Search } from "lucide-react";
import { formatMc, formatSol, shortAddr, timeAgo } from "@/lib/format";
import { TokenAvatar } from "@/components/TokenAvatar";
import type { CoinWithStats } from "@/components/CoinCard";

type FilterTab = "POOLS" | "PAYING_5X" | "PUMPSWAP" | "NEW";
type ViewMode = "GRID" | "LIST";

export default function ExplorePage() {
  const [coins, setCoins] = useState<CoinWithStats[]>([]);
  const [filter, setFilter] = useState<FilterTab>("POOLS");
  const [viewMode, setViewMode] = useState<ViewMode>("GRID");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const q = new URLSearchParams(window.location.search).get("q");
      if (q) setSearch(q);
    }
  }, []);

  useEffect(() => {
    fetch("/api/coins")
      .then((r) => r.json())
      .then((d) => setCoins(d.coins ?? []))
      .finally(() => setLoading(false));
  }, []);

  const filteredCoins = useMemo(() => {
    let list = [...coins];
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.ticker.toLowerCase().includes(q) ||
          c.mint.toLowerCase().includes(q)
      );
    }
    switch (filter) {
      case "PAYING_5X":
        list = list
          .filter((c) => c.qualified5xCount > 0)
          .sort((a, b) => b.topMultiple - a.topMultiple);
        break;
      case "PUMPSWAP":
        list = list
          .filter((c) => c.phase === "PUMPSWAP")
          .sort((a, b) => b.totalFeePoolSol - a.totalFeePoolSol);
        break;
      case "NEW":
        list.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case "POOLS":
      default:
        list.sort((a, b) => b.totalFeePoolSol - a.totalFeePoolSol);
        break;
    }
    return list;
  }, [coins, filter, search]);

  return (
    <div className="space-y-6 pt-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-white">
            Explore
          </h1>
          <p className="mt-1.5 text-sm text-white/45">
            Live Pump.fun coins routing creator fees to verified 2x+ callers.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter coins..."
            className="h-10 w-full rounded-full border border-white/[0.1] bg-[#111111] pl-10 pr-4 text-sm text-white placeholder-white/40 outline-none focus:border-white/[0.25]"
          />
        </div>
      </div>

      {/* Filter Pills + View Mode */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "POOLS", label: "All coins" },
              { id: "PAYING_5X", label: "Paying" },
              { id: "PUMPSWAP", label: "PumpSwap" },
              { id: "NEW", label: "New" },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-white text-[#0A0A0A]"
                    : "text-white/55 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex rounded-full border border-white/[0.08] bg-[#171717] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("GRID")}
            aria-label="Grid view"
            className={`rounded-full p-1.5 transition-colors ${
              viewMode === "GRID"
                ? "bg-white text-[#0A0A0A]"
                : "text-white/50 hover:text-white"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("LIST")}
            aria-label="List view"
            className={`rounded-full p-1.5 transition-colors ${
              viewMode === "LIST"
                ? "bg-white text-[#0A0A0A]"
                : "text-white/50 hover:text-white"
            }`}
          >
            <List className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Cards / Table */}
      {loading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-[270px] animate-pulse rounded-2xl border border-white/[0.06] bg-[#171717]"
            />
          ))}
        </div>
      ) : filteredCoins.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.06] bg-[#171717] px-6 py-16 text-center text-sm text-white/45">
          No coins match your search.
        </div>
      ) : viewMode === "GRID" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCoins.map((coin) => {
            const callerPoolSol = Number((coin.totalFeePoolSol * 0.8).toFixed(2));
            const mode = coin.payoutMode ?? "BUYBACK_CALLOUT";
            const isPaying = mode !== "BUYBACK_CALLOUT";
            const hasCustomImage =
              coin.imageUrl &&
              !coin.imageUrl.includes("api.dicebear.com") &&
              coin.imageUrl.startsWith("http");

            const badgeText = isPaying
              ? `${coin.topMultiple}x · ${coin.qualified5xCount} paying`
              : coin.phase === "PUMPSWAP"
                ? "PumpSwap"
                : `Curve ${coin.bondingCurveProgress}%`;

            return (
              <Link
                key={coin.mint}
                href={`/coin/${coin.mint}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717] transition-all hover:border-white/20"
              >
                <div className="p-2 pb-0">
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#0F0F0F]">
                    {hasCustomImage ? (
                      <img
                        src={coin.imageUrl}
                        alt={coin.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-white/[0.05] to-transparent">
                        <span className="font-mono text-2xl font-semibold text-white/25">
                          ${coin.ticker.slice(0, 6)}
                        </span>
                      </div>
                    )}

                    <span className="money-figure absolute right-2 top-2 rounded-full border border-white/[0.08] bg-[#0A0A0A]/90 px-2 py-0.5 text-[10px] text-white/65">
                      {timeAgo(coin.createdAt)}
                    </span>

                    <span className="absolute bottom-2 left-2 inline-flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0A0A0A]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                      {isPaying && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                      )}
                      <span className="truncate">{badgeText}</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 p-3.5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="min-w-0 truncate text-[13px] font-medium text-white">
                      {coin.name}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-white/40">
                      {coin.ticker}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-4">
                    <span className="flex items-baseline gap-1.5">
                      <span className="money-figure text-[15px] font-semibold text-white">
                        {formatMc(coin.marketCap)}
                      </span>
                      <span className="text-[11px] text-white/35">MC</span>
                    </span>
                    <span className="flex items-baseline gap-1.5">
                      <span
                        className={`money-figure text-[15px] font-semibold ${
                          isPaying ? "text-[#22C55E]" : "text-white"
                        }`}
                      >
                        {formatSol(callerPoolSol)}
                      </span>
                      <span className="text-[11px] text-white/35">Pool</span>
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#171717]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] text-[12px] text-white/40">
                  <th className="px-4 py-3 font-medium">Coin</th>
                  <th className="px-4 py-3 text-right font-medium">Market cap</th>
                  <th className="px-4 py-3 text-right font-medium">Caller pool</th>
                  <th className="px-4 py-3 text-right font-medium">Top call</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredCoins.map((coin) => {
                  const callerPoolSol = Number((coin.totalFeePoolSol * 0.8).toFixed(2));
                  const mode = coin.payoutMode ?? "BUYBACK_CALLOUT";
                  const isPaying = mode !== "BUYBACK_CALLOUT";
                  return (
                    <tr
                      key={coin.mint}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/coin/${coin.mint}`}
                          className="flex items-center gap-3"
                        >
                          <TokenAvatar
                            ticker={coin.ticker}
                            imageUrl={coin.imageUrl}
                            size="xs"
                          />
                          <div>
                            <div className="flex items-baseline gap-2">
                              <span className="text-[13px] font-medium text-white">
                                {coin.name}
                              </span>
                              <span className="font-mono text-[11px] text-white/40">
                                ${coin.ticker}
                              </span>
                            </div>
                            <div className="font-mono text-[11px] text-white/30">
                              {shortAddr(coin.mint, 4)} · {timeAgo(coin.createdAt)}
                            </div>
                          </div>
                        </Link>
                      </td>
                      <td className="money-figure px-4 py-3 text-right text-[13px] font-medium text-white">
                        {formatMc(coin.marketCap)}
                      </td>
                      <td className="money-figure px-4 py-3 text-right text-[13px] font-semibold text-[#22C55E]">
                        {formatSol(callerPoolSol)}
                      </td>
                      <td className="money-figure px-4 py-3 text-right font-mono text-[13px] text-white">
                        {coin.topMultiple > 0 ? `${coin.topMultiple}x` : "—"}
                      </td>
                      <td className="px-4 py-3 text-[12px] text-white/60">
                        {isPaying
                          ? `Paying (${coin.qualified5xCount})`
                          : coin.phase === "PUMPSWAP"
                            ? "PumpSwap"
                            : `Curve ${coin.bondingCurveProgress}%`}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/coin/${coin.mint}`}
                          className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] px-3 py-1 text-[12px] text-white/80 hover:bg-white/[0.08] hover:text-white"
                        >
                          Open <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
