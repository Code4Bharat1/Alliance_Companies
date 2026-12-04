"use client";

import type { AccentKey, StatementLine } from "@/data/content";

interface SplitTextProps {
  lines: readonly StatementLine[];
  className?: string;
}

const ACCENT_COLOR_MAP: Record<AccentKey, string> = {
  orange: "text-[var(--color-orange)]",
  blue: "text-[var(--color-blue)]",
  green: "text-[var(--color-green)]",
  navy: "text-[var(--color-navy)]",
};

export function SplitText({ lines, className = "" }: SplitTextProps) {
  return (
    <h2 className={className}>
      {lines.map((line, lineIdx) => (
        <span key={lineIdx} className="block">
          {line.segments.map((segment, segIdx) => {
            const words = segment.text.split(/(\s+)/);
            const accentClass = segment.accent
              ? ACCENT_COLOR_MAP[segment.accent]
              : "text-[var(--color-navy)]";

            return words.map((part, wordIdx) => {
              if (/^\s+$/.test(part)) {
                return <span key={`${segIdx}-${wordIdx}`}>{part}</span>;
              }
              if (!part) return null;

              return (
                <span
                  key={`${segIdx}-${wordIdx}`}
                  className={`split-word inline-block ${
                    segment.highlight
                      ? `font-serif italic font-normal ${accentClass} tracking-normal`
                      : "font-sans font-bold text-[var(--color-navy)]"
                  }`}
                >
                  {part}
                </span>
              );
            });
          })}
        </span>
      ))}
    </h2>
  );
}
