import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/** "[01] LABEL ———" section marker in IBM Plex Mono. */
export function SectionTag({
  index,
  children,
  className,
}: {
  index?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("label-mono flex items-center gap-3", className)}>
      {index && <span className="border-2 border-current px-1.5 py-0.5 leading-none">{index}</span>}
      <span>{children}</span>
      <span className="h-px flex-1 bg-current opacity-40" />
    </div>
  );
}

export function StatusDot({ color = "#E6FF50", className }: { color?: string; className?: string }) {
  return (
    <span className={cn("relative inline-flex h-2.5 w-2.5", className)} aria-hidden>
      <span className="absolute inset-0 animate-ping-slow rounded-full" style={{ background: color }} />
      <span className="relative h-2.5 w-2.5 rounded-full" style={{ background: color }} />
    </span>
  );
}

/** Small mono chip. */
export function Chip({
  children,
  color,
  onColor = "#17171D",
  className,
  outline,
}: {
  children: ReactNode;
  color?: string;
  onColor?: string;
  className?: string;
  outline?: boolean;
}) {
  return (
    <span
      className={cn(
        "label-mono inline-flex items-center gap-1.5 border-2 px-1.5 py-0.5 leading-none",
        outline ? "bg-transparent" : "",
        className,
      )}
      style={
        outline
          ? { borderColor: color ?? "currentColor", color: color ?? "inherit" }
          : { background: color ?? "#F4EFE6", color: onColor, borderColor: color ?? "#F4EFE6" }
      }
    >
      {children}
    </span>
  );
}

/** Corner brackets for "viewfinder" frames. */
export function Brackets({ className, color = "#E6FF50", size = 16 }: { className?: string; color?: string; size?: number }) {
  const base = { width: size, height: size, borderColor: color } as const;
  return (
    <div className={cn("pointer-events-none absolute inset-0", className)} aria-hidden>
      <span className="absolute left-0 top-0 border-l-[3px] border-t-[3px]" style={base} />
      <span className="absolute right-0 top-0 border-r-[3px] border-t-[3px]" style={base} />
      <span className="absolute bottom-0 left-0 border-b-[3px] border-l-[3px]" style={base} />
      <span className="absolute bottom-0 right-0 border-b-[3px] border-r-[3px]" style={base} />
    </div>
  );
}
