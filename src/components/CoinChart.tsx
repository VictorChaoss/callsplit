"use client";

import React, { useMemo, useState } from "react";
import { formatMc } from "@/lib/format";
import type { NativeCallout } from "@/lib/types";

interface Props {
  ticker: string;
  currentMc: number;
  requiredMultiple: number;
  callouts: NativeCallout[];
  onSimulatePump?: (multiplier: number) => void;
}

interface ChartPoint {
  idx: number;
  mc: number;
  label: string;
}

export function CoinChart({
  ticker,
  currentMc,
  requiredMultiple,
  callouts,
}: Props) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const points = useMemo<ChartPoint[]>(() => {
    const seed = ticker
      .split("")
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const count = 48;
    const minEntry = callouts.reduce(
      (min, c) => Math.min(min, c.entryMc),
      Math.max(6000, currentMc * 0.12)
    );
    const startMc = Math.max(5500, Math.min(minEntry * 0.75, currentMc * 0.2));

    const arr: ChartPoint[] = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const base = startMc * Math.pow(currentMc / startMc, Math.pow(t, 0.85));
      const wave1 = Math.sin(i * 0.45 + seed) * 0.1;
      const wave2 = Math.cos(i * 1.1 + seed * 0.5) * 0.045;
      const mc =
        i === count - 1
          ? currentMc
          : Math.max(4500, Math.round(base * (1 + (wave1 + wave2) * (1 - t * 0.4))));
      const minsAgo = (count - 1 - i) * 5;
      arr.push({
        idx: i,
        mc,
        label: minsAgo === 0 ? "Now" : `${minsAgo}m ago`,
      });
    }
    return arr;
  }, [ticker, currentMc, callouts]);

  const width = 920;
  const height = 280;
  const padL = 16;
  const padR = 72;
  const padT = 28;
  const padB = 26;

  const maxMc =
    Math.max(
      ...points.map((p) => p.mc),
      ...callouts.map((c) => c.entryMc * requiredMultiple * 0.55)
    ) * 1.08;
  const minMc = Math.min(...points.map((p) => p.mc)) * 0.88;
  const range = Math.max(1, maxMc - minMc);

  const xOf = (i: number) =>
    padL + (i / (points.length - 1)) * (width - padL - padR);
  const yOf = (mc: number) =>
    padT + (1 - (mc - minMc) / range) * (height - padT - padB);

  // Smooth Catmull-Rom-like quadratic path for an Apple Stocks / Linear feel
  const linePath = useMemo(() => {
    if (points.length < 2) return "";
    let d = `M ${xOf(0).toFixed(1)} ${yOf(points[0].mc).toFixed(1)}`;
    for (let i = 1; i < points.length - 1; i++) {
      const xc = (xOf(i) + xOf(i + 1)) / 2;
      const yc = (yOf(points[i].mc) + yOf(points[i + 1].mc)) / 2;
      d += ` Q ${xOf(i).toFixed(1)} ${yOf(points[i].mc).toFixed(1)}, ${xc.toFixed(1)} ${yc.toFixed(1)}`;
    }
    const last = points.length - 1;
    d += ` L ${xOf(last).toFixed(1)} ${yOf(points[last].mc).toFixed(1)}`;
    return d;
  }, [points]);

  const areaPath = `${linePath} L ${xOf(points.length - 1).toFixed(1)} ${(
    height - padB
  ).toFixed(1)} L ${xOf(0).toFixed(1)} ${(height - padB).toFixed(1)} Z`;

  const plottedCallouts = useMemo(() => {
    return callouts.slice(0, 5).map((c) => {
      let bestIdx = 4;
      let bestDiff = Infinity;
      for (let i = 2; i < points.length - 4; i++) {
        const diff = Math.abs(points[i].mc - c.entryMc);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestIdx = i;
        }
      }
      return { callout: c, idx: bestIdx };
    });
  }, [callouts, points]);

  const gridTicks = [0, 0.33, 0.66, 1].map((r) => minMc + range * r);
  const activePoint =
    hoveredIdx !== null ? points[hoveredIdx] : points[points.length - 1];
  const pctChange =
    points[0].mc > 0
      ? Math.round(((activePoint.mc - points[0].mc) / points[0].mc) * 100)
      : 0;

  return (
    <div className="bg-[#171717]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <div className="flex items-baseline gap-3">
          <span className="text-sm font-medium text-white">${ticker}</span>
          <span className="money-figure text-lg font-semibold text-white">
            {formatMc(activePoint.mc)}
          </span>
          <span
            className={`money-figure text-xs font-medium ${
              pctChange >= 0 ? "text-[#22C55E]" : "text-red-400"
            }`}
          >
            {pctChange >= 0 ? `+${pctChange}%` : `${pctChange}%`}
          </span>
          <span className="text-xs text-white/35">{activePoint.label}</span>
        </div>

        <span className="rounded-full border border-white/[0.08] bg-[#0A0A0A] px-3 py-1 text-[11px] text-white/55">
          5m TWAP · {requiredMultiple}x tier
        </span>
      </div>

      {/* Interactive Chart Canvas */}
      <div className="relative w-full overflow-x-auto bg-[#0F0F0F] px-3 py-4">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[268px] w-full min-w-[600px]"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="callsplitAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Subtle Hairline Grid */}
          {gridTicks.map((val, idx) => {
            const y = yOf(val);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="1"
                />
                <text
                  x={width - padR + 10}
                  y={y + 3.5}
                  fill="rgba(255,255,255,0.34)"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {formatMc(val)}
                </text>
              </g>
            );
          })}

          {/* Area + Smooth White Line */}
          <path d={areaPath} fill="url(#callsplitAreaGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Plotted Caller Entry Pins */}
          {plottedCallouts.map(({ callout, idx }) => {
            const cx = xOf(idx);
            const cy = yOf(points[idx].mc);
            const isDisq = callout.status === "DISQUALIFIED";
            const dotColor = isDisq ? "#f87171" : "#22C55E";
            return (
              <g key={callout.id}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx}
                  y2={height - padB}
                  stroke={dotColor}
                  strokeOpacity="0.25"
                  strokeDasharray="2 3"
                  strokeWidth="1"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r="4.5"
                  fill="#0A0A0A"
                  stroke={dotColor}
                  strokeWidth="2"
                />
                <rect
                  x={cx - 44}
                  y={Math.max(4, cy - 28)}
                  width="88"
                  height="18"
                  fill="#171717"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                  rx="9"
                />
                <text
                  x={cx}
                  y={Math.max(16, cy - 16)}
                  textAnchor="middle"
                  fill={isDisq ? "#f87171" : "#ffffff"}
                  fontSize="9.5"
                  fontWeight="500"
                  fontFamily="Inter, -apple-system, sans-serif"
                >
                  {callout.callerHandle.slice(0, 11)}
                </text>
              </g>
            );
          })}

          {/* Hover Crosshair Columns */}
          {points.map((p, i) => {
            const colW = (width - padL - padR) / points.length;
            const x = xOf(i);
            return (
              <rect
                key={p.idx}
                x={x - colW / 2}
                y={padT}
                width={colW}
                height={height - padT - padB}
                fill="transparent"
                onMouseEnter={() => setHoveredIdx(i)}
              />
            );
          })}

          {hoveredIdx !== null && (
            <g>
              <line
                x1={xOf(hoveredIdx)}
                y1={padT}
                x2={xOf(hoveredIdx)}
                y2={height - padB}
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="1"
              />
              <circle
                cx={xOf(hoveredIdx)}
                cy={yOf(points[hoveredIdx].mc)}
                r="4.5"
                fill="#ffffff"
                stroke="#0A0A0A"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Subtle Footer Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] px-5 py-3 text-xs text-white/40">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
            Verified caller entry
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-400" />
            Forfeited (&lt;15m dump)
          </span>
        </div>
        <span>Hover chart to inspect MC</span>
      </div>
    </div>
  );
}
