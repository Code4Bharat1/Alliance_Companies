"use client";

interface MarqueeProps {
  items: readonly string[];
  direction?: "left" | "right";
  variant?: "serif-accent" | "sans-navy";
  className?: string;
}

export function Marquee({
  items,
  direction = "left",
  variant = "sans-navy",
  className = "",
}: MarqueeProps) {
  const animationClass =
    direction === "left" ? "animate-marquee-left" : "animate-marquee-right";

  const textStyle =
    variant === "serif-accent"
      ? "font-serif italic font-normal text-[var(--color-orange)]/45"
      : "font-sans font-bold uppercase tracking-tight text-[var(--hero-marquee-blue)]/45";

  const sizeClass =
    variant === "serif-accent"
      ? "text-[clamp(1.75rem,6.4vw,3.2rem)] md:text-[clamp(34px,4.6vw,88px)]"
      : "text-[clamp(1.75rem,6.4vw,3.2rem)] md:text-[clamp(36px,4.4vw,84px)]";

  const trackGapClass =
    variant === "serif-accent"
      ? "gap-6 pr-6 sm:gap-8 sm:pr-8 lg:gap-12 lg:pr-12"
      : "gap-6 pr-6 sm:gap-8 sm:pr-8 md:gap-[2.2vw] md:pr-[2.2vw]";

  const itemGapClass =
    variant === "serif-accent"
      ? "gap-6 sm:gap-8 lg:gap-12"
      : "gap-6 sm:gap-8 md:gap-[2.2vw]";

  const renderTrack = (trackIndex: number) => (
    <div
      key={trackIndex}
      className={`flex shrink-0 items-center ${trackGapClass}`}
      aria-hidden={trackIndex === 1}
    >
      {items.map((line, idx) => (
        <span
          key={`${trackIndex}-${idx}`}
          className={`inline-flex items-center ${itemGapClass} whitespace-nowrap`}
        >
          <span
            className={`${sizeClass} leading-[0.95] select-none ${textStyle}`}
          >
            {line}
          </span>
          <span
            className="inline-block h-2 w-2 lg:h-2.5 lg:w-2.5 rotate-45 rounded-[2px] bg-[var(--color-blue)]/30"
            aria-hidden="true"
          />
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={`w-full overflow-hidden pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <div className={`flex w-max ${animationClass}`}>
        {renderTrack(0)}
        {renderTrack(1)}
      </div>
    </div>
  );
}
