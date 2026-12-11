"use client";

import React, { useState } from "react";
import { ArrowUpRight, SlidersHorizontal, Upload } from "lucide-react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { VersionedTransaction } from "@solana/web3.js";
import { PLATFORM_TOKEN } from "@/lib/pump/constants";

type LiquidityPair = "SOL" | "PUMP" | "USDC" | "CUSTOM";

export default function LaunchPage() {
  const { connection } = useConnection();
  const { sendTransaction, signTransaction, connected, publicKey } = useWallet();

  const [name, setName] = useState("");
  const [ticker, setTicker] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [liquidityPair, setLiquidityPair] = useState<LiquidityPair>("SOL");
  const [customPairMint, setCustomPairMint] = useState("");
  const [initialBuySol, setInitialBuySol] = useState("0");
  const [twitter, setTwitter] = useState("");
  const [telegram, setTelegram] = useState("");
  const [website, setWebsite] = useState("");
  const [showSocials, setShowSocials] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [pendingSig, setPendingSig] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError("Image must be under 8MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const img = new Image();
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          setUploadedPreview(canvas.toDataURL("image/jpeg", 0.82));
        } else {
          setUploadedPreview(reader.result as string);
        }
        setImageUrl("");
        setError("");
      };
      img.onerror = () => {
        setUploadedPreview(reader.result as string);
        setImageUrl("");
        setError("");
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const activeImage = uploadedPreview || imageUrl.trim() || null;

  const handleLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");

    if (!connected || !publicKey) {
      setError("Connect your Solana wallet first.");
      return;
    }
    if (!name.trim() || !ticker.trim()) {
      setError("Coin name and ticker are required.");
      return;
    }
    if (liquidityPair === "CUSTOM" && !customPairMint.trim()) {
      setError("Enter a custom pair mint or select SOL / PUMP / USDC.");
      return;
    }

    setSubmitting(true);
    let preparedMint: string | null = null;
    try {
      const buyAmount = Math.max(0, parseFloat(initialBuySol) || 0);

      setStatusMsg("Building atomic Pump.fun launch tx...");
      const prepRes = await fetch("/api/launch/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorWallet: publicKey.toBase58(),
          name,
          ticker,
          description,
          imageUrl: activeImage || undefined,
          liquidityPair,
          customQuoteMint: liquidityPair === "CUSTOM" ? customPairMint : undefined,
          initialBuySol: buyAmount,
          twitter,
          telegram,
          website,
        }),
      });
      const prep = (await prepRes.json()) as {
        coin?: { mint: string };
        txBase64?: string;
        mint?: string;
        error?: string;
      };
      if (!prepRes.ok || !prep.txBase64 || !prep.mint) {
        throw new Error(prep.error || "Failed to prepare Pump.fun launch tx");
      }
      preparedMint = prep.mint;

      setStatusMsg(
        buyAmount > 0
          ? `Approve launch + ${buyAmount} SOL buy in wallet...`
          : "Approve Pump.fun launch in wallet..."
      );
      const rawBytes = Uint8Array.from(atob(prep.txBase64), (c) => c.charCodeAt(0));
      const tx = VersionedTransaction.deserialize(rawBytes);

      let sig: string;
      let signedRaw: Uint8Array | null = null;
      if (signTransaction) {
        const signedTx = await signTransaction(tx);
        signedRaw = signedTx.serialize();
        setStatusMsg("Broadcasting to Solana mainnet...");
        sig = await connection.sendRawTransaction(signedRaw, {
          skipPreflight: false,
          maxRetries: 5,
        });
      } else {
        sig = await sendTransaction(tx, connection);
        setStatusMsg("Broadcasting to Solana mainnet...");
      }

      setStatusMsg("Confirming on Solana...");
      setPendingSig(sig);
      const deadline = Date.now() + 45_000;
      let lastBroadcast = Date.now();
      let confirmed = false;
      while (Date.now() < deadline) {
        const { value } = await connection.getSignatureStatuses([sig], {
          searchTransactionHistory: true,
        });
        const st = value[0];
        if (st?.err) {
          throw new Error(`Solana tx failed: ${JSON.stringify(st.err)}`);
        }
        if (
          st?.confirmationStatus === "processed" ||
          st?.confirmationStatus === "confirmed" ||
          st?.confirmationStatus === "finalized"
        ) {
          confirmed = true;
          break;
        }
        if (signedRaw && Date.now() - lastBroadcast >= 2000) {
          connection
            .sendRawTransaction(signedRaw, { skipPreflight: true, maxRetries: 0 })
            .catch(() => {});
          lastBroadcast = Date.now();
        }
        await new Promise((r) => setTimeout(r, 600));
      }

      if (!confirmed) {
        throw new Error(
          `Transaction still pending (${sig}). No funds were sent to any escrow — check Solscan.`
        );
      }

      setStatusMsg("Live on Pump.fun! Opening coin page...");
      window.location.assign(`/coin/${prep.mint}`);
      return;
    } catch (err) {
      if (preparedMint && publicKey) {
        fetch(
          `/api/launch/prepare?mint=${encodeURIComponent(preparedMint)}&creatorWallet=${encodeURIComponent(publicKey.toBase58())}`,
          { method: "DELETE" }
        ).catch(() => {});
      }
      setError(
        err instanceof Error ? err.message : "Network error while launching coin"
      );
    } finally {
      setSubmitting(false);
      setStatusMsg("");
    }
  };

  return (
    <div className="space-y-8 pt-8">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">
          Launch
        </h1>
        <p className="mt-1.5 text-sm text-white/45">
          Deploy natively on Pump.fun with creator fees routed to verified 2x+ callers
          every hour.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleLaunch}
          className="space-y-5 rounded-2xl border border-white/[0.06] bg-[#171717] p-6 lg:col-span-7"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/60">
                Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Coin name"
                className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#0A0A0A] px-3.5 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-white/30"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/60">
                Ticker *
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-white/35">
                  $
                </span>
                <input
                  type="text"
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value.toUpperCase())}
                  placeholder="TICKER"
                  maxLength={10}
                  className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#0A0A0A] pl-7 pr-3.5 font-mono text-sm uppercase text-white placeholder-white/30 outline-none transition-colors focus:border-white/30"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/60">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this coin about?"
              className="w-full rounded-xl border border-white/[0.1] bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-white/30"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/60">
              Image
            </label>
            <label className="group flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-white/[0.14] bg-[#0A0A0A] p-3.5 transition-colors hover:border-white/30">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] bg-[#171717]">
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Upload className="h-4 w-4 text-white/45 group-hover:text-white" />
                )}
              </div>
              <div>
                <div className="text-sm font-medium text-white">
                  {activeImage ? "Change image" : "Upload PNG, JPG, or GIF"}
                </div>
                <div className="text-xs text-white/40">Max 8MB · 1:1 recommended</div>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Liquidity Pair */}
          <div>
            <label className="mb-2 block text-xs font-medium text-white/60">
              Pool liquidity pair
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => setLiquidityPair("SOL")}
                className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-medium transition-colors ${
                  liquidityPair === "SOL"
                    ? "border-white bg-white text-[#0A0A0A]"
                    : "border-white/[0.08] bg-[#0A0A0A] text-white/65 hover:border-white/20 hover:text-white"
                }`}
              >
                SOL
              </button>

              <button
                type="button"
                onClick={() => setLiquidityPair("PUMP")}
                className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-medium transition-colors ${
                  liquidityPair === "PUMP"
                    ? "border-white bg-white text-[#0A0A0A]"
                    : "border-white/[0.08] bg-[#0A0A0A] text-white/65 hover:border-white/20 hover:text-white"
                }`}
              >
                PUMP
              </button>

              <button
                type="button"
                onClick={() => setLiquidityPair("USDC")}
                className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-medium transition-colors ${
                  liquidityPair === "USDC"
                    ? "border-white bg-white text-[#0A0A0A]"
                    : "border-white/[0.08] bg-[#0A0A0A] text-white/65 hover:border-white/20 hover:text-white"
                }`}
              >
                USDC
              </button>

              <button
                type="button"
                onClick={() => setLiquidityPair("CUSTOM")}
                className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition-colors ${
                  liquidityPair === "CUSTOM"
                    ? "border-white bg-white text-[#0A0A0A]"
                    : "border-white/[0.08] bg-[#0A0A0A] text-white/65 hover:border-white/20 hover:text-white"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Custom
              </button>
            </div>

            {liquidityPair === "CUSTOM" && (
              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={customPairMint}
                  onChange={(e) => setCustomPairMint(e.target.value)}
                  placeholder="Quote token mint address..."
                  className="h-10 flex-1 rounded-xl border border-white/[0.1] bg-[#0A0A0A] px-3 font-mono text-xs text-white placeholder-white/30 outline-none focus:border-white/30"
                />
                <button
                  type="button"
                  onClick={() => setCustomPairMint(PLATFORM_TOKEN.MINT)}
                  className="rounded-xl border border-white/[0.12] px-3.5 text-xs font-medium text-white hover:bg-white/[0.06]"
                >
                  $CALLSPLIT
                </button>
              </div>
            )}
          </div>

          {/* Initial Dev Buy */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/60">
              Initial buy (SOL, optional)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={initialBuySol}
              onChange={(e) => setInitialBuySol(e.target.value)}
              placeholder="0.0"
              className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#0A0A0A] px-3.5 font-mono text-sm text-white outline-none transition-colors focus:border-white/30"
            />
          </div>

          {/* Optional Socials */}
          <div>
            <button
              type="button"
              onClick={() => setShowSocials(!showSocials)}
              className="text-xs font-medium text-white/55 transition-colors hover:text-white"
            >
              {showSocials ? "− Hide social links" : "+ Add social links (optional)"}
            </button>

            {showSocials && (
              <div className="mt-3 space-y-2.5">
                <input
                  type="url"
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                  placeholder="X / Twitter URL"
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3.5 text-xs text-white placeholder-white/30 outline-none focus:border-white/30"
                />
                <input
                  type="url"
                  value={telegram}
                  onChange={(e) => setTelegram(e.target.value)}
                  placeholder="Telegram URL"
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3.5 text-xs text-white placeholder-white/30 outline-none focus:border-white/30"
                />
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="Website URL"
                  className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#0A0A0A] px-3.5 text-xs text-white placeholder-white/30 outline-none focus:border-white/30"
                />
              </div>
            )}
          </div>

          {submitting && (
            <div className="rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 px-4 py-3 text-xs leading-relaxed text-[#22C55E]">
              <div className="font-semibold">
                Deploying on Solana — keep this tab open
              </div>
              <div className="mt-1 text-white/75">
                Confirming your coin on Pump.fun and locking creator fees to the caller
                vault. Redirecting automatically once confirmed.
              </div>
              {pendingSig && (
                <a
                  href={`https://solscan.io/tx/${pendingSig}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 inline-block underline hover:text-white"
                >
                  View live tx on Solscan ↗
                </a>
              )}
            </div>
          )}

          {error && (
            <div className="break-all rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-neutral-200 disabled:opacity-45"
          >
            {submitting ? statusMsg || "Creating coin..." : "Launch on Pump.fun"}
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </form>

        {/* Live Card Preview + Fee Routing Summary */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
            <div className="mb-3 text-xs font-medium text-white/45">
              Live card preview
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0A0A0A]">
              <div className="p-2 pb-0">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#141414]">
                  {activeImage ? (
                    <img
                      src={activeImage}
                      alt="Token preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-mono text-2xl font-semibold text-white/20">
                      ${ticker || "TICKER"}
                    </div>
                  )}
                  <span className="absolute right-2 top-2 rounded-full border border-white/[0.08] bg-[#0A0A0A]/90 px-2.5 py-0.5 text-[10px] text-white/65">
                    Just now
                  </span>
                  <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0A0A0A]/90 px-2.5 py-1 text-[11px] font-medium text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                    {liquidityPair} Pair
                  </span>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-medium text-white">
                    {name || "Your coin name"}
                  </span>
                  <span className="font-mono text-xs text-white/40">
                    ${ticker || "TICKER"}
                  </span>
                </div>
                <div className="mt-2.5 flex items-baseline gap-5">
                  <span className="money-figure text-sm font-semibold text-white">
                    $5.2K <span className="text-[11px] font-normal text-white/35">MC</span>
                  </span>
                  <span className="money-figure text-sm font-semibold text-[#22C55E]">
                    80% <span className="text-[11px] font-normal text-white/35">Callers</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#171717] p-5">
            <div className="text-xs font-medium text-white/45">Fee routing</div>
            <div className="mt-3 divide-y divide-white/[0.06] text-[13px]">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-white/55">Verified 2x+ callers</span>
                <span className="font-mono font-medium text-[#22C55E]">80%</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-white/55">Sweep cadence</span>
                <span className="font-mono text-white">Every 1 hour</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-white/55">Multiplier weights</span>
                <span className="font-mono text-white">1× / 2.5× / 4×</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-white/55">No 2x+ calls in round</span>
                <span className="text-white">Buyback &amp; burn $CALLSPLIT</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
