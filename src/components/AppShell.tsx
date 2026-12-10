"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  Check,
  ChevronsLeft,
  ChevronsRight,
  Compass,
  Copy,
  Download,
  FileText,
  LayoutGrid,
  Menu,
  PlusSquare,
  Search,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { PLATFORM_TOKEN } from "@/lib/pump/constants";
import { shortAddr } from "@/lib/format";
import { Footer } from "@/components/Footer";

const WalletMultiButton = dynamic(
  () =>
    import("@solana/wallet-adapter-react-ui").then((m) => m.WalletMultiButton),
  { ssr: false }
);

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: LayoutGrid },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/payments", label: "Payments", icon: Wallet },
  { href: "/claim", label: "Claim Fees", icon: Download },
  { href: "/flywheel", label: "Flywheel", icon: TrendingUp },
  { href: "/launch", label: "Launch", icon: PlusSquare },
  { href: "/protocol", label: "Docs", icon: FileText },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const copyCa = () => {
    navigator.clipboard.writeText(PLATFORM_TOKEN.MINT);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      router.push("/explore");
      return;
    }
    router.push(`/explore?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="flex min-h-screen bg-[#0A0A0A] text-white">
      {/* =================================================================
          COLLAPSIBLE LEFT SIDEBAR (Exact UsePaid 275px / 80px Rail)
         ================================================================= */}
      <aside
        className={`sticky top-0 z-40 hidden h-svh shrink-0 border-r border-white/[0.08] bg-[#0A0A0A] transition-[width] duration-200 lg:flex lg:flex-col lg:justify-between ${
          collapsed ? "w-20" : "w-[275px]"
        }`}
      >
        <div className="flex flex-col px-3 pt-0">
          {/* Logo Row (h-16 matching header) */}
          <Link
            href="/"
            aria-label="Callsplit - home"
            className="flex h-16 w-fit items-center rounded-full px-2.5 text-white transition-colors hover:bg-white/[0.05]"
          >
            {collapsed ? (
              <img
                src="/callsplit-icon.svg"
                alt="Callsplit"
                className="h-7 w-7 shrink-0 object-contain"
              />
            ) : (
              <img
                src="/callsplit-logo-white.svg"
                alt="Callsplit"
                className="h-6 w-auto shrink-0 object-contain"
              />
            )}
          </Link>

          {/* Primary Nav (Exact X / UsePaid Scale: text-xl leading-[26px] gap-5) */}
          <nav aria-label="Primary" className="mt-1">
            <ul className="flex flex-col gap-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      title={item.label}
                      className={`group flex w-fit cursor-pointer items-center gap-5 rounded-full px-3 py-3 transition-colors hover:bg-white/[0.05] ${
                        active
                          ? "text-white"
                          : "text-white/70 hover:text-white"
                      }`}
                    >
                      <Icon
                        className="h-[25px] w-[25px] shrink-0"
                        strokeWidth={active ? 2 : 1.7}
                      />
                      {!collapsed && (
                        <span
                          className={`text-[19px] leading-[26px] tracking-[-0.015em] ${
                            active ? "font-bold" : "font-normal"
                          }`}
                        >
                          {item.label}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Bottom Pinned Account / CA Pill */}
        <div className="px-3 pb-3">
          <button
            onClick={copyCa}
            title="Copy Callsplit Contract Address"
            className={`mb-1 flex items-center gap-3 rounded-full p-2 text-left transition-colors hover:bg-white/[0.05] ${
              collapsed ? "w-fit" : "w-full p-3"
            }`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#171717] p-2 ring-1 ring-white/[0.09]">
              <img
                src="/callsplit-icon.svg"
                alt="Callsplit"
                className="h-5 w-5 object-contain"
              />
            </span>
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-white">
                    Callsplit
                  </span>
                  <span className="block truncate font-mono text-xs text-white/45">
                    {shortAddr(PLATFORM_TOKEN.MINT, 4)}
                  </span>
                </span>
                {copied ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 shrink-0 text-white/45" />
                )}
              </>
            )}
          </button>
        </div>

        {/* Collapse Trigger Perched on Border */}
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.1] bg-[#0A0A0A] text-white/55 transition-colors hover:bg-[#171717] hover:text-white"
        >
          {collapsed ? (
            <ChevronsRight className="h-4 w-4" />
          ) : (
            <ChevronsLeft className="h-4 w-4" />
          )}
        </button>
      </aside>

      {/* =================================================================
          MAIN COLUMN (64px TOP HEADER + CONTENT + FOOTER)
         ================================================================= */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-white/[0.08] bg-[#0A0A0A]/90 backdrop-blur-md">
          <div className="flex h-full items-center gap-4 px-4 lg:px-6">
            {/* Mobile Brand */}
            <Link href="/" className="flex items-center lg:hidden">
              <img
                src="/callsplit-logo-white.svg"
                alt="Callsplit"
                className="h-5 w-auto object-contain"
              />
            </Link>

            {/* Centered Pill Search Bar (Exact UsePaid h-11 max-w-[560px]) */}
            <form
              onSubmit={handleSearch}
              className="hidden min-w-0 flex-1 justify-center lg:flex"
            >
              <div className="flex h-11 w-full max-w-[560px] items-center rounded-full border border-white/[0.1] bg-[#0A0A0A] px-4 transition-colors focus-within:border-white/[0.25]">
                <Search className="h-4 w-4 shrink-0 text-white/45" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search"
                  className="h-10 min-w-0 flex-1 bg-transparent pl-2.5 text-sm leading-4 text-white placeholder-white/45 outline-none"
                />
              </div>
            </form>

            {/* Right Actions */}
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <Link
                href="/launch"
                className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-neutral-200"
              >
                Launch
              </Link>

              <div className="hidden lg:block">
                <WalletMultiButton />
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Open menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-[#171717] lg:hidden"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-b border-white/[0.08] bg-[#111111] px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3.5 rounded-full px-3 py-2.5 text-[15px] ${
                      active
                        ? "bg-white/[0.08] font-semibold text-white"
                        : "text-white/65"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                );
              })}
              <div className="mt-2 border-t border-white/[0.08] pt-3">
                <WalletMultiButton />
              </div>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-20 lg:px-6">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}
