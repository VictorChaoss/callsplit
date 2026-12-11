"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { Check, Copy } from "lucide-react";
import { PLATFORM_TOKEN } from "@/lib/pump/constants";
import { shortAddr } from "@/lib/format";

const WalletMultiButton = dynamic(
  () =>
    import("@solana/wallet-adapter-react-ui").then((m) => m.WalletMultiButton),
  { ssr: false }
);

export function Navbar() {
  const pathname = usePathname();
  const [copied, setCopied] = useState(false);

  const navLinks = [
    { href: "/", label: "Pools" },
    { href: "/launch", label: "Launch" },
    { href: "/claim", label: "Claim" },
    { href: "/flywheel", label: "Flywheel" },
    { href: "/protocol", label: "Docs" },
  ];

  const copyPlatformCa = () => {
    if (!PLATFORM_TOKEN.MINT) return;
    navigator.clipboard.writeText(PLATFORM_TOKEN.MINT);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <header className="sticky top-0 z-50 h-12 w-full border-b border-[#1C212E] bg-[#090B0F]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Left: Brand + Clean Sentence-Case Nav */}
          <div className="flex h-full items-center gap-6">
            <Link href="/" className="flex shrink-0 items-center gap-2">
              <img
                src="/logo.png"
                alt="$CALLSPLIT"
                className="h-6 w-6 rounded-[5px] border border-[#2B313F] bg-[#0E1117] object-contain"
              />
              <span className="text-[14px] font-semibold tracking-[-0.02em] text-[#EAECEF]">
                callsplit
              </span>
            </Link>

            <nav className="hidden h-full items-center gap-1 lg:flex">
              {navLinks.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative flex h-full items-center px-3 text-[13px] font-medium transition ${
                      active
                        ? "text-[#EAECEF]"
                        : "text-[#848E9C] hover:text-[#EAECEF]"
                    }`}
                  >
                    {link.label}
                    {active && (
                      <span className="absolute bottom-0 left-3 right-3 h-[2px] bg-[#2EE59D]" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Understated CA Copy + Wallet */}
          <div className="flex shrink-0 items-center gap-2">
            {PLATFORM_TOKEN.MINT && (
              <button
                onClick={copyPlatformCa}
                title="Copy $CALLSPLIT Contract Address"
                className="hidden h-8 items-center gap-2 rounded-md border border-[#1C212E] bg-[#0E1117] px-2.5 text-[12px] transition hover:border-[#2B313F] md:inline-flex"
              >
                <span className="text-[#848E9C]">$CALLSPLIT</span>
                <span className="font-mono text-[11px] text-[#EAECEF]">
                  {shortAddr(PLATFORM_TOKEN.MINT, 4)}
                </span>
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#2EE59D]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#5E6673]" />
                )}
              </button>
            )}

            <WalletMultiButton />
          </div>
        </div>
      </header>

      {/* Mobile sub-nav */}
      <div className="flex items-center justify-around border-b border-[#1C212E] bg-[#090B0F] px-2 py-1.5 lg:hidden">
        {navLinks.map((link) => {
          const active =
            link.href === "/"
              ? pathname === "/"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded px-2.5 py-1 text-[12px] font-medium ${
                active ? "bg-[#141923] text-[#EAECEF]" : "text-[#848E9C]"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </>
  );
}
