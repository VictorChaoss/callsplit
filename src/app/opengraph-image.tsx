import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Callsplit — Route creator fees to 2x+ callers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0A0A0A",
          padding: "72px 84px",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Mark + Wordmark */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <svg
            width="52"
            height="52"
            viewBox="0 -2 96 96"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fill="#FFFFFF"
              fillRule="evenodd"
              d="M8 24 L49 24 L65 8 L88 8 L88 33 L72 33 L56 49 L8 49 Z M8 59 L60 59 L76 43 L88 43 L88 68 L81 68 L65 84 L8 84 Z"
            />
          </svg>
          <span
            style={{
              fontSize: "34px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#FFFFFF",
            }}
          >
            CALLSPLIT
          </span>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "74px",
              fontWeight: 600,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
            }}
          >
            Route creator fees to 2x+ callers.
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "rgba(255,255,255,0.52)",
              lineHeight: 1.35,
            }}
          >
            Deploy natively on Pump.fun. Verified callers split 80% of creator fees
            every hour—or fees buy back &amp; burn $CALLSPLIT.
          </div>
        </div>

        {/* Bottom Pill Strip */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {["80% Caller Pool", "1h Sweeps", "5m TWAP Verified", "15m Hold Guard"].map(
            (item) => (
              <div
                key={item}
                style={{
                  display: "flex",
                  alignItems: "center",
                  borderRadius: "9999px",
                  border: "1px solid rgba(255,255,255,0.14)",
                  backgroundColor: "#171717",
                  padding: "10px 22px",
                  fontSize: "19px",
                  fontWeight: 500,
                  color: "rgba(255,255,255,0.85)",
                }}
              >
                {item}
              </div>
            )
          )}
        </div>
      </div>
    ),
    { ...size }
  );
}
