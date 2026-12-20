import type { SVGProps } from "react";
import type { VenueType } from "@/types/festival";

type P = SVGProps<SVGSVGElement>;

export function ArrowRight(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="square" {...props}>
      <path d="M3 12h17M13 5l7 7-7 7" />
    </svg>
  );
}

export function ArrowUpRight(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="square" {...props}>
      <path d="M6 18L18 6M8 6h10v10" />
    </svg>
  );
}

export function Close(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="square" {...props}>
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

export function Plus(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="square" {...props}>
      <path d="M12 4v16M4 12h16" />
    </svg>
  );
}

export function Minus(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="square" {...props}>
      <path d="M4 12h16" />
    </svg>
  );
}

export function Reset(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="square" {...props}>
      <path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5" />
    </svg>
  );
}

/** Pictogram per venue type, drawn on a 24×24 grid in currentColor. */
export function VenueGlyph({ type, ...props }: P & { type: VenueType }) {
  const common = { viewBox: "0 0 24 24", fill: "currentColor", ...props };
  switch (type) {
    case "main-stage":
      return (
        <svg {...common}>
          <rect x="2" y="15" width="20" height="4" />
          <rect x="4" y="4" width="16" height="9" />
          <rect x="2" y="3" width="3" height="12" />
          <rect x="19" y="3" width="3" height="12" />
        </svg>
      );
    case "dome":
      return (
        <svg {...common}>
          <path d="M2 19a10 10 0 0 1 20 0z" />
        </svg>
      );
    case "warehouse":
      return (
        <svg {...common}>
          <path d="M2 20V9l5 3V9l5 3V9l5 3V5h5v15z" />
        </svg>
      );
    case "open-air":
      return (
        <svg {...common}>
          <path d="M2 20a10 10 0 0 1 20 0h-4a6 6 0 0 0-12 0z" />
          <rect x="9" y="4" width="6" height="6" />
        </svg>
      );
    case "tent":
      return (
        <svg {...common}>
          <path d="M12 2l10 14v4H2v-4z" />
        </svg>
      );
    case "rooftop":
      return (
        <svg {...common}>
          <rect x="9" y="8" width="6" height="13" />
          <rect x="5" y="6" width="14" height="3" />
          <rect x="11.2" y="1" width="1.6" height="5" />
        </svg>
      );
  }
}
