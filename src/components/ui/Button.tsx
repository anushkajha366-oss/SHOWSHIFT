import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";
import { ArrowRight } from "./Icons";

type Variant = "volt" | "chalk" | "outline" | "ink" | "signal";

const VARIANTS: Record<Variant, string> = {
  volt: "bg-volt text-ink border-ink shadow-[6px_6px_0_0_#F4EFE6] hover:shadow-[10px_10px_0_0_#FF513D]",
  chalk: "bg-chalk text-ink border-ink shadow-[6px_6px_0_0_#494BFF] hover:shadow-[10px_10px_0_0_#E6FF50]",
  signal: "bg-signal text-ink border-ink shadow-[6px_6px_0_0_#E6FF50] hover:shadow-[10px_10px_0_0_#F4EFE6]",
  ink: "bg-ink text-chalk border-chalk shadow-[6px_6px_0_0_#FF513D] hover:shadow-[10px_10px_0_0_#E6FF50]",
  outline:
    "bg-transparent text-chalk border-chalk shadow-[6px_6px_0_0_rgba(244,239,230,0.0)] hover:bg-chalk hover:text-ink hover:shadow-[10px_10px_0_0_#494BFF]",
};

interface Props {
  to: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  arrow?: boolean;
  size?: "md" | "lg";
}

/** Brutalist link-button: hard border, hard shadow that grows and shifts on hover. */
export function LinkButton({ to, children, variant = "volt", className, arrow = true, size = "md" }: Props) {
  return (
    <Link
      to={to}
      className={cn(
        "group relative inline-flex items-center justify-between gap-6 border-[3px] font-display uppercase transition-all duration-200",
        "hover:-translate-x-1 hover:-translate-y-1 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
        size === "lg" ? "px-6 py-5 text-2xl sm:text-3xl" : "px-5 py-3.5 text-xl",
        VARIANTS[variant],
        className,
      )}
    >
      <span className="leading-none tracking-wide">{children}</span>
      {arrow && (
        <ArrowRight
          className={cn(
            "shrink-0 transition-transform duration-200 group-hover:translate-x-1.5",
            size === "lg" ? "h-7 w-7" : "h-5 w-5",
          )}
        />
      )}
    </Link>
  );
}
