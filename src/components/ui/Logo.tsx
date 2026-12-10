type LogoProps = {
  /** Base size in px (or CSS length string). Everything inside scales with it (em based). Default 16 */
  size?: number | string;
  /** Hide the "GROUP OF COMPANIES / SINCE 2011" lines (useful for tiny navbar) */
  compact?: boolean;
  className?: string;
};

/**
 * Alliance Group logo lockup:
 * Static alliance-icon.svg on the left + crisp HTML typographic lockup on the right.
 */
export default function Logo({ size = 16, compact = false, className = "" }: LogoProps) {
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
      aria-label="Alliance Group of Companies"
      role="img"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/alliance-icon.svg"
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="sync"
        loading="eager"
        style={{
          height: "4.6em",
          width: "5.1em",
          flex: "none",
          display: "block",
        }}
      />

      <div
        className="brand-text"
        style={{
          fontFamily: "var(--font-logo), 'Montserrat', system-ui, sans-serif",
          color: "#0B1F3A",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "fit-content",
          gap: "0.48em",
          flex: "none",
        }}
      >
        <span
          className="brand-name"
          style={{
            fontSize: "2.05em",
            fontWeight: 600,
            letterSpacing: "0.18em",
            marginRight: "-0.18em",
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          ALLIANCE
        </span>
        {!compact && (
          <div
            className="brand-sub"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.42em",
              width: "100%",
            }}
          >
            <span
              className="line"
              aria-hidden="true"
              style={{
                flex: 1,
                height: "0.28em",
                minHeight: "2px",
                backgroundColor: "var(--brand-orange-line, #E8680C)",
              }}
            />
            <span
              style={{
                fontSize: "0.715em",
                letterSpacing: "0.015em",
                marginRight: "-0.015em",
                fontWeight: 600,
                color: "#0B1F3A",
                lineHeight: 1,
                whiteSpace: "nowrap",
              }}
            >
              GROUP OF COMPANIES
            </span>
            <span
              className="line"
              aria-hidden="true"
              style={{
                flex: 1,
                height: "0.28em",
                minHeight: "2px",
                backgroundColor: "var(--brand-orange-line, #E8680C)",
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
