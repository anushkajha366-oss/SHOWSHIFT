import type { ReactNode } from "react";
import { useCountUp } from "@/hooks/useCountUp";
import { formatNumber } from "@/lib/time";

/** Oversized brutalist KPI tile. Numbers are always passed in from selectors, never typed in. */
export function StatBlock({
  index,
  label,
  value,
  caption,
  bg,
  fg,
  delay = 0,
  watermark,
}: {
  index: string;
  label: string;
  value: number;
  caption: ReactNode;
  bg: string;
  fg: string;
  delay?: number;
  watermark?: ReactNode;
}) {
  const shown = useCountUp(value, 1400, delay + 200);
  return (
    <div
      className="reveal relative flex min-h-[15rem] flex-col justify-between overflow-hidden border-[3px] border-chalk p-4 sm:p-5"
      style={{ background: bg, color: fg, animationDelay: `${delay}ms` }}
    >
      {watermark && (
        <div className="pointer-events-none absolute -bottom-6 -right-6 h-44 w-44 opacity-[0.14]" aria-hidden>
          {watermark}
        </div>
      )}
      <div className="label-mono flex items-center justify-between">
        <span className="border-2 border-current px-1.5 py-0.5 leading-none">{index}</span>
        <span>{label}</span>
      </div>
      <div
        className="font-display text-[clamp(5rem,16vw,8.5rem)] xl:text-[clamp(4.5rem,7vw,8.5rem)] leading-[0.82] tabular-nums"
        aria-label={`${label}: ${formatNumber(value)}`}
      >
        {formatNumber(shown)}
      </div>
      <div className="label-mono border-t-2 border-current pt-2 text-[0.66rem] leading-relaxed">{caption}</div>
    </div>
  );
}
