import {
  DEMO_CALLER_HANDLE,
  DEMO_CALLER_WALLET,
  PLATFORM_TOKEN,
  ROUND_DURATION_HOURS,
} from "./pump/constants";
import {
  calculateRoundDistribution,
  evaluateCalloutQualification,
} from "./pump/fees-engine";
import type {
  BuybackEvent,
  Coin,
  FlywheelStats,
  NativeCallout,
  TickerEvent,
} from "./types";

interface AppStoreState {
  coins: Coin[];
  callouts: NativeCallout[];
  buybacks: BuybackEvent[];
  ticker: TickerEvent[];
  currentRound: number;
  totalSolSweptToBuyback: number;
  totalCallBurned: number;
  totalSolPaidToCallers: number;
}

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
const hoursFromNow = (h: number) => new Date(Date.now() + h * 3_600_000).toISOString();

function createInitialState(): AppStoreState {
  const state: AppStoreState = {
    coins: [],
    callouts: [],
    buybacks: [],
    ticker: [],
    currentRound: 1,
    totalSolSweptToBuyback: 0,
    totalCallBurned: 0,
    totalSolPaidToCallers: 0,
  };

  recalculateAllPayouts(state);
  return state;
}

function recalculateAllPayouts(state: AppStoreState): void {
  const coinMap = new Map(state.coins.map((c) => [c.mint, c]));

  // 1. Evaluate anti-abuse, 5m TWAP qualification & equality weights
  for (const callout of state.callouts) {
    const coin = coinMap.get(callout.mint);
    const evalRes = evaluateCalloutQualification(callout, coin?.marketCap);
    callout.currentMultiple = evalRes.currentMultiple;
    callout.peakMultiple = evalRes.peakMultiple;
    callout.sustained5x = evalRes.sustained5x;
    callout.weightScore = evalRes.weightScore;
    callout.disqualifiedReason = evalRes.disqualifiedReason;

    if (callout.status !== "PAID") {
      if (evalRes.disqualifiedReason) {
        callout.status = "DISQUALIFIED";
        callout.estimatedPayoutSol = 0;
      } else {
        callout.status = evalRes.sustainedPrimary ? "QUALIFIED_5X" : "TRACKING";
      }
    }
  }

  // 2. Compute estimated SOL payouts per coin from 80% of live creator fees (including 2x waterfall)
  for (const coin of state.coins) {
    coin.totalFeePoolSol = Number(
      (coin.bondingCurveFeesSol + coin.pumpSwapFeesSol).toFixed(4)
    );
    const coinCallouts = state.callouts.filter((c) => c.mint === coin.mint);
    const dist = calculateRoundDistribution(coin, coinCallouts);
    const payoutMap = new Map(dist.payouts.map((p) => [p.calloutId, p.solAmount]));

    for (const c of coinCallouts) {
      if (c.status !== "PAID") {
        c.estimatedPayoutSol = payoutMap.get(c.id) ?? 0;
        if (c.estimatedPayoutSol > 0) {
          c.status = "QUALIFIED_5X";
        }
      }
    }
  }
}

const globalForStore = globalThis as unknown as {
  __CALLOUT_STORE__?: AppStoreState;
};

export function getStore(): AppStoreState {
  if (!globalForStore.__CALLOUT_STORE__) {
    globalForStore.__CALLOUT_STORE__ = createInitialState();
  }
  return globalForStore.__CALLOUT_STORE__;
}

export function addLaunchedCoin(input: {
  name: string;
  ticker: string;
  description: string;
  imageUrl?: string;
  creatorWallet: string;
  initialBuySol?: number;
  twitter?: string;
  telegram?: string;
  website?: string;
}): Coin {
  const store = getStore();
  const rand = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
  const mint = `${rand.padEnd(36, "x").slice(0, 36)}call`;
  const initBuy = Math.max(0, Number(input.initialBuySol ?? 0));
  const initialMc = Math.round(5200 + initBuy * 1800);
  const initialFee = Number((initBuy * 0.003).toFixed(4));

  const coin: Coin = {
    mint,
    name: input.name.trim(),
    ticker: input.ticker.trim().toUpperCase().replace(/^\$/, ""),
    description: input.description.trim() || "Launched on callout.fun — 80% dev fees to 5x+ pump.fun callers.",
    imageUrl:
      input.imageUrl?.trim() ||
      `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(input.ticker)}&backgroundColor=1b1d28`,
    creatorWallet: input.creatorWallet || DEMO_CALLER_WALLET,
    vaultAddress: `Vault${mint.slice(0, 32)}`,
    phase: "BONDING_CURVE",
    bondingCurveProgress: Math.min(95, Math.round(8 + initBuy * 4)),
    marketCap: initialMc,
    priceUsd: initialMc / 1_000_000_000,
    volume24h: Math.round(initBuy * 180),
    holders: 1,
    bondingCurveFeesSol: Math.max(0.05, initialFee),
    pumpSwapFeesSol: 0,
    totalFeePoolSol: Math.max(0.05, initialFee),
    lifetimeFeesPaidSol: 0,
    roundNumber: store.currentRound,
    roundEndsAt: hoursFromNow(ROUND_DURATION_HOURS),
    createdAt: new Date().toISOString(),
    twitter: input.twitter,
    telegram: input.telegram,
    website: input.website,
  };

  store.coins.unshift(coin);
  store.ticker.unshift({
    id: `tk-${Date.now()}`,
    type: "LAUNCH",
    walletShort: `${coin.creatorWallet.slice(0, 4)}...${coin.creatorWallet.slice(-4)}`,
    action: "launched",
    ticker: coin.ticker,
    amountLabel: "80% caller pool",
    mint: coin.mint,
    timestamp: new Date().toISOString(),
  });
  store.ticker = store.ticker.slice(0, 20);

  recalculateAllPayouts(store);
  return coin;
}

export function claimCallerRewards(
  wallet: string,
  calloutId?: string
): { claimedTotalSol: number; claimedIds: string[]; txSignature: string } {
  const store = getStore();
  const targets = store.callouts.filter(
    (c) =>
      c.callerWallet === wallet &&
      !c.claimed &&
      c.estimatedPayoutSol > 0 &&
      (!calloutId || c.id === calloutId)
  );

  let claimedTotalSol = 0;
  const claimedIds: string[] = [];
  const txSignature = `5Claim${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)}`;

  for (const c of targets) {
    const amount = c.estimatedPayoutSol;
    claimedTotalSol += amount;
    c.claimed = true;
    c.claimedSol = amount;
    c.status = "PAID";
    c.claimTx = txSignature;
    claimedIds.push(c.id);

    const coin = store.coins.find((x) => x.mint === c.mint);
    if (coin) {
      coin.lifetimeFeesPaidSol = Number((coin.lifetimeFeesPaidSol + amount).toFixed(4));
    }

    store.ticker.unshift({
      id: `tk-claim-${Date.now()}-${c.id}`,
      type: "CLAIM",
      walletShort: `${wallet.slice(0, 4)}...${wallet.slice(-4)}`,
      action: `claimed ${amount.toFixed(2)} SOL (${c.peakMultiple}x) on`,
      ticker: c.coinTicker,
      amountLabel: `+${amount.toFixed(2)} SOL`,
      mint: c.mint,
      timestamp: new Date().toISOString(),
    });
  }

  store.totalSolPaidToCallers = Number(
    (store.totalSolPaidToCallers + claimedTotalSol).toFixed(4)
  );
  store.ticker = store.ticker.slice(0, 20);

  return {
    claimedTotalSol: Number(claimedTotalSol.toFixed(4)),
    claimedIds,
    txSignature,
  };
}

export function runRoundSettlement(): {
  roundSettled: number;
  buybacksExecuted: BuybackEvent[];
  totalBuybackSol: number;
} {
  const store = getStore();
  const settledRound = store.currentRound;
  const buybacksExecuted: BuybackEvent[] = [];
  let totalBuybackSol = 0;

  for (const coin of store.coins) {
    const coinCallouts = store.callouts.filter((c) => c.mint === coin.mint);
    const dist = calculateRoundDistribution(coin, coinCallouts);

    if (dist.buybackSol > 0) {
      const callBought = Math.round(dist.buybackSol * 323_000);
      const evt: BuybackEvent = {
        id: `bb-${Date.now()}-${coin.ticker}`,
        roundNumber: settledRound,
        sourceMint: coin.mint,
        sourceTicker: coin.ticker,
        solSwept: dist.buybackSol,
        callTokensBought: callBought,
        burned: true,
        txSignature: `5Buyback${Math.random().toString(36).slice(2, 12)}`,
        timestamp: new Date().toISOString(),
        reason: "NO_5X_CALLOUTS",
      };
      buybacksExecuted.push(evt);
      store.buybacks.unshift(evt);
      totalBuybackSol += dist.buybackSol;
      store.totalSolSweptToBuyback = Number(
        (store.totalSolSweptToBuyback + dist.buybackSol).toFixed(4)
      );
      store.totalCallBurned += callBought;

      // Reset swept fees for the next round
      coin.bondingCurveFeesSol = Number((0.15 + Math.random() * 0.4).toFixed(3));
      coin.pumpSwapFeesSol = 0;

      store.ticker.unshift({
        id: `tk-bb-${Date.now()}-${coin.ticker}`,
        type: "BUYBACK",
        walletShort: "Vault",
        action: `swept ${dist.buybackSol.toFixed(2)} SOL from $${coin.ticker} (<5x) → burned`,
        ticker: PLATFORM_TOKEN.TICKER,
        amountLabel: `${(callBought / 1000).toFixed(0)}K $CALL`,
        timestamp: new Date().toISOString(),
      });
    }

    coin.roundNumber = settledRound + 1;
    coin.roundEndsAt = hoursFromNow(ROUND_DURATION_HOURS);
  }

  store.currentRound = settledRound + 1;
  store.ticker = store.ticker.slice(0, 20);
  recalculateAllPayouts(store);

  return {
    roundSettled: settledRound,
    buybacksExecuted,
    totalBuybackSol: Number(totalBuybackSol.toFixed(4)),
  };
}

export function simulateCoinPump(mint: string, multiplier: number): Coin | null {
  const store = getStore();
  const coin = store.coins.find((c) => c.mint === mint);
  if (!coin) return null;

  const mult = Math.max(1.05, Math.min(5, multiplier));
  const addedVol = Math.round(coin.marketCap * (mult - 1) * 1.4);
  coin.marketCap = Math.round(coin.marketCap * mult);
  coin.priceUsd = coin.marketCap / 1_000_000_000;
  coin.volume24h += addedVol;
  coin.holders += Math.round(12 * mult);

  if (coin.marketCap >= 69_000) {
    coin.phase = "PUMPSWAP";
    coin.bondingCurveProgress = 100;
    coin.pumpSwapFeesSol = Number(
      (coin.pumpSwapFeesSol + (addedVol * 0.004) / 180).toFixed(3)
    );
  } else {
    coin.bondingCurveProgress = Math.min(
      99,
      Math.round((coin.marketCap / 69_000) * 100)
    );
    coin.bondingCurveFeesSol = Number(
      (coin.bondingCurveFeesSol + (addedVol * 0.003) / 180).toFixed(3)
    );
  }

  for (const c of store.callouts) {
    if (c.mint === mint) {
      c.currentMc = coin.marketCap;
      c.peakMc = Math.max(c.peakMc, coin.marketCap);
      c.twap5mMc = Math.round(coin.marketCap * 0.97);
    }
  }

  recalculateAllPayouts(store);
  return coin;
}

export function getFlywheelStats(): FlywheelStats {
  const store = getStore();
  return {
    platformTokenTicker: PLATFORM_TOKEN.TICKER,
    platformTokenMint: PLATFORM_TOKEN.MINT,
    platformTokenMc: 0,
    totalSolSweptToBuyback: store.totalSolSweptToBuyback,
    totalCallBurned: store.totalCallBurned,
    totalSolPaidToCallers: store.totalSolPaidToCallers,
    totalQualified5xCalls: store.callouts.filter((c) => c.sustained5x).length,
    currentRound: store.currentRound,
    nextSettlementAt: store.coins[0]?.roundEndsAt ?? hoursFromNow(ROUND_DURATION_HOURS),
    recentBuybacks: store.buybacks.slice(0, 20),
  };
}
