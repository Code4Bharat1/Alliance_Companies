"use client";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

interface OdometerProps {
  initialValue: string;
  fontSize?: string;
  lineHeight?: number;
  letterSpacing?: string;
  colAttrName?: string;
  className?: string;
}

export function Odometer({
  initialValue,
  fontSize = "clamp(8rem, 22vw, 24rem)",
  lineHeight = 0.82,
  letterSpacing = "-0.04em",
  colAttrName = "data-odo-col",
  className = "",
}: OdometerProps) {
  const chars = Array.from(initialValue);

  return (
    <div
      aria-hidden="true"
      className={`select-none font-extrabold ${className}`}
      style={{
        fontSize,
        lineHeight,
        letterSpacing,
      }}
    >
      <div className="flex items-center">
        {chars.map((ch, colIdx) => {
          const digit = Number(ch);
          const safeDigit = Number.isNaN(digit) ? 0 : digit;
          const attr = { [colAttrName]: colIdx };

          return (
            <div key={colIdx} className="relative h-[1em] overflow-hidden">
              <div
                {...attr}
                className="flex flex-col will-change-transform"
                style={{
                  transform: `translate3d(0, ${-safeDigit * 10}%, 0)`,
                }}
              >
                {DIGITS.map((d) => (
                  <span
                    key={d}
                    className="flex h-[1em] items-center justify-center"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
