"use client";

interface WaveEdgeProps {
  fill: string;
  className?: string;
}

export function WaveBottomEdge({ fill, className = "" }: WaveEdgeProps) {
  return (
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute left-0 w-full h-[11vh] block ${className}`}
      style={{ top: "calc(100% - 1px)" }}
      aria-hidden="true"
    >
      <path
        d="M0,0 L1440,0 L1440,42 C1370,108 1310,16 1230,68 C1150,118 1075,24 985,84 C900,120 820,20 735,70 C645,118 570,18 485,82 C395,120 315,24 225,74 C140,116 70,22 0,62 Z"
        fill={fill}
      />
    </svg>
  );
}

export function WaveTopEdge({ fill, className = "" }: WaveEdgeProps) {
  return (
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute left-0 w-full h-[11vh] block ${className}`}
      style={{ bottom: "calc(100% - 1px)" }}
      aria-hidden="true"
    >
      <path
        d="M0,120 L1440,120 L1440,56 C1360,12 1285,96 1205,40 C1120,4 1045,92 955,34 C865,6 785,88 695,38 C605,4 525,94 440,42 C350,8 265,98 180,36 C105,4 45,76 0,48 Z"
        fill={fill}
      />
    </svg>
  );
}
