import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { Logomark, Wordmark } from "@/components/brand/Wordmark";
import { StatusDot } from "@/components/ui/Primitives";
import { cn } from "@/utils/cn";
import { NAV_ITEMS } from "./nav";

/**
 * Operations frame used by /command and /festival:
 * a numbered wayfinding rail on desktop, a compact signage bar on mobile.
 * Navigation is deliberately dark and quiet so operational data owns the colour.
 */
export function AppFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="min-h-[100dvh] bg-ink text-chalk">
      {/* desktop rail */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[84px] flex-col border-r-[3px] border-chalk/90 bg-ink lg:flex">
        <Link to="/" className="group flex h-[84px] items-center justify-center border-b-[3px] border-chalk/90" aria-label="SHOWSHIFT home">
          <Logomark className="h-9 w-9 transition-transform duration-300 group-hover:rotate-90" />
        </Link>
        <nav className="flex flex-1 flex-col" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "group relative flex flex-1 max-h-44 flex-col items-center justify-between border-b-[3px] border-chalk/90 px-2 py-4 transition-colors",
                  isActive ? "bg-volt text-ink" : "text-chalk hover:bg-chalk hover:text-ink",
                )
              }
            >
              <span className="label-mono">{item.code}</span>
              <span className="font-display text-3xl leading-none tracking-wide [writing-mode:vertical-rl] rotate-180">
                {item.label}
              </span>
              <span className="label-mono text-[0.58rem] opacity-60 group-hover:opacity-100">↗</span>
            </NavLink>
          ))}
          <div className="hazard-red mt-auto h-3 w-full" aria-hidden />
        </nav>
        <div className="flex flex-col items-center gap-3 px-2 py-4">
          <StatusDot />
          <Link
            to="/command?focus=incident-desk"
            aria-label="Open Incident Desk"
            title="Open Incident Desk"
            className="label-mono text-[0.58rem] [writing-mode:vertical-rl] rotate-180 opacity-60 transition-colors hover:text-volt focus-visible:text-volt focus-visible:outline focus-visible:outline-2 focus-visible:outline-volt"
          >
            PART 02 · INCIDENTS ↗
          </Link>
        </div>
      </aside>

      {/* mobile bar */}
      <header className="sticky top-0 z-40 flex h-14 items-stretch border-b-[3px] border-chalk/90 bg-ink lg:hidden">
        <Link to="/" className="flex w-14 items-center justify-center border-r-[3px] border-chalk/90" aria-label="SHOWSHIFT home">
          <Logomark className="h-7 w-7" />
        </Link>
        <Wordmark className="my-auto ml-3 mr-auto text-2xl" />
        <nav className="flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "flex w-14 flex-col items-center justify-center border-l-[3px] border-chalk/90 label-mono text-[0.6rem]",
                  isActive ? "bg-volt text-ink" : "text-chalk",
                )
              }
            >
              <span>{item.code}</span>
              <span className="font-display text-sm tracking-wider">{item.label.slice(0, 4)}</span>
            </NavLink>
          ))}
        </nav>
      </header>

      <main className={cn("lg:pl-[84px]", className)}>{children}</main>
    </div>
  );
}
