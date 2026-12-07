import { useId } from "react";

type LogoProps = {
  /** Base size in px. Everything inside scales with it (em based). Default 16 */
  size?: number;
  /** Hide the "GROUP OF COMPANIES / SINCE 2011" lines (useful for tiny navbar) */
  compact?: boolean;
  className?: string;
};

/**
 * Pure-vector Alliance Group logo (transparent background, always crisp).
 * Icon = inline SVG, text = real font (set --font-logo in layout.tsx via next/font Montserrat).
 */
export default function Logo({ size = 16, compact = false, className = "" }: LogoProps) {
  const id = useId().replace(/:/g, "");
  const reservedWidth = compact ? "18.5em" : "20em";

  return (
    <div
      className={`inline-flex items-center select-none ${className}`}
      style={{
        fontSize: size,
        gap: "0.9em",
        lineHeight: 1,
        width: reservedWidth,
        minWidth: reservedWidth,
        height: "4.6em",
        minHeight: "4.6em",
        flex: "none",
      }}
      aria-label="Alliance Group of Companies, since 2011"
      role="img"
    >
      <svg
        viewBox="24 2 82 74"
        style={{ height: "4.6em", width: "5.1em", flex: "none" }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${id}o`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFB400" />
            <stop offset="1" stopColor="#FF6A00" />
          </linearGradient>
          <linearGradient id={`${id}b`} x1="0.2" y1="0" x2="0.9" y2="1">
            <stop offset="0" stopColor="#1B9BF0" />
            <stop offset="0.55" stopColor="#1273CC" />
            <stop offset="1" stopColor="#0A4A9E" />
          </linearGradient>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#86C232" />
            <stop offset="0.6" stopColor="#3E9B35" />
            <stop offset="1" stopColor="#12843A" />
          </linearGradient>
        </defs>
        <path d="M60 4H69L90 46L70 38L65 25L58 40L46 33Z" fill={`url(#${id}o)`} />
        <path d="M46 33L52 21L64 26L58 40Z" fill="#FF6A00" opacity=".55" />
        <path d="M45 35L53 39L42 42Z" fill="#1486D0" />
        <path
          d="M40 45L56 47C60 48 62.5 50 64 52C58 52 52 54 48 58C45 63 44 69 43 74H26Z"
          fill={`url(#${id}b)`}
        />
        <path
          d="M46 43C58 40 78 42 92 56C98 62 101 68 103 74H86C82 64 76 58 66 51C60 47 52 45 46 43Z"
          fill={`url(#${id}g)`}
        />
        <path d="M93 57C98 62 101 68 103 74H88C89 68 90 62 93 57Z" fill="#0E7F38" opacity=".7" />
      </svg>

      <div
        style={{
          fontFamily: "var(--font-logo), 'Montserrat', system-ui, sans-serif",
          color: "#0B1F3A",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.45em",
          flex: "none",
        }}
      >
        <span
          style={{
            fontSize: "2.1em",
            fontWeight: 600,
            letterSpacing: "0.14em",
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          ALLIANCE
        </span>
        {!compact && (
          <>
            <span style={{ display: "flex", alignItems: "center", gap: "0.7em", width: "100%" }}>
              <i style={{ flex: 1, height: 1, background: "#D8B98A" }} />
              <span style={{ fontSize: "0.72em", letterSpacing: "0.2em", fontWeight: 500, whiteSpace: "nowrap" }}>
                GROUP OF COMPANIES
              </span>
              <i style={{ flex: 1, height: 1, background: "#D8B98A" }} />
            </span>
            <span
              style={{
                fontSize: "0.78em",
                letterSpacing: "0.22em",
                fontWeight: 500,
                whiteSpace: "nowrap",
              }}
            >
              SINCE 2011
            </span>
          </>
        )}
      </div>
    </div>
  );
}
