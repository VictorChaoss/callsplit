import type { Metadata } from "next";
import "./globals.css";
import { SolanaWalletProvider } from "@/components/WalletContextProvider";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Callsplit — Route Creator Fees to 2x+ Callers",
  description:
    "Deploy on Pump.fun with creator fees routed to verified 2x+ native callers every hour. No 2x? Fees automatically buy back & burn $CALLSPLIT.",
  openGraph: {
    title: "Callsplit — Route Creator Fees to 2x+ Callers",
    description:
      "Deploy natively on Pump.fun. Verified 2x+ callers split 80% of creator fees every hour.",
    siteName: "Callsplit",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Callsplit — Route Creator Fees to 2x+ Callers",
    description:
      "Deploy natively on Pump.fun. Verified 2x+ callers split 80% of creator fees every hour.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" type="image/svg+xml" href="/callsplit-icon.svg" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#0A0A0A] font-sans text-white antialiased selection:bg-white/20 selection:text-white">
        <SolanaWalletProvider>
          <AppShell>{children}</AppShell>
        </SolanaWalletProvider>
      </body>
    </html>
  );
}
