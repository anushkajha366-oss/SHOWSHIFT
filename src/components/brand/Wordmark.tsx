import { cn } from "@/utils/cn";

/**
 * SHOWSHIFT wordmark — the word is sliced through the middle and the lower half "shifts"
 * sideways, a literal picture of a schedule being rebuilt.
 */
export function Wordmark({
  className,
  top = "text-chalk",
  bottom = "text-signal",
  shift = "0.07em",
}: {
  className?: string;
  top?: string;
  bottom?: string;
  shift?: string;
}) {
  return (
    <span
      role="img"
      aria-label="SHOWSHIFT"
      className={cn("relative inline-block font-display leading-[1.15] select-none whitespace-nowrap", className)}
    >
      <span aria-hidden className={cn("block", top)} style={{ clipPath: "inset(-30% -10% 46% -10%)" }}>
        SHOWSHIFT
      </span>
      <span
        aria-hidden
        className={cn("absolute inset-0 block", bottom)}
        style={{ clipPath: "inset(54% -10% -30% -10%)", transform: `translateX(${shift})` }}
      >
        SHOWSHIFT
      </span>
      {/* invisible spacer keeps the shifted half from clipping the layout */}
      <span aria-hidden className="invisible block h-0 overflow-hidden">
        SHOWSHIFT
      </span>
    </span>
  );
}

/** Square logomark: two bars, one displaced. */
export function Logomark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden>
      <rect width="32" height="32" fill="#FF513D" />
      <rect x="4" y="6" width="17" height="6" fill="#17171D" />
      <rect x="11" y="14" width="17" height="6" fill="#F4EFE6" />
      <rect x="4" y="22" width="9" height="4" fill="#17171D" />
    </svg>
  );
}
