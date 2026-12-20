import { lazy, Suspense, useState } from "react";
import type { Festival } from "@/types/festival";
import { SiteMap } from "@/components/festival/SiteMap";
import { Brackets } from "@/components/ui/Primitives";
import { useInView } from "@/hooks/useInView";
import { useWebGLSupport } from "@/hooks/useWebGL";

const FestivalScene = lazy(() => import("@/components/festival/scene/FestivalScene"));

/** Auto-orbiting live 3D preview (lazy, only once scrolled into view). Falls back to the 2D plan. */
export function PreviewViewport({ festival }: { festival: Festival }) {
  const [ref, seen] = useInView<HTMLDivElement>("200px 0px 200px 0px");
  const webgl = useWebGLSupport();
  const [failed, setFailed] = useState(false);
  const use3d = webgl && !failed;

  return (
    <div ref={ref} className="relative aspect-[4/3] w-full overflow-hidden border-[3px] border-chalk bg-ink sm:aspect-[16/10]">
      {seen && use3d && (
        <Suspense fallback={<Loading />}>
          <FestivalScene festival={festival} preview className="pointer-events-none absolute inset-0" onFail={() => setFailed(true)} />
        </Suspense>
      )}
      {(!use3d) && <SiteMap festival={festival} interactive={false} className="absolute inset-0 h-full w-full" />}
      {!seen && use3d && <Loading />}
      <Brackets className="m-3" />
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_100px_rgba(23,23,29,0.85)]" />
      <div className="label-mono pointer-events-none absolute left-5 top-5 flex items-center gap-2 bg-ink px-2 py-1 text-[0.62rem]">
        <span className="inline-block h-2 w-2 animate-blink rounded-full bg-signal" />
        {use3d ? "LIVE 3D PREVIEW · AUTO-ORBIT" : "2D SITE PLAN"}
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <span className="font-display text-4xl text-volt animate-blink">LOADING SITE…</span>
    </div>
  );
}
