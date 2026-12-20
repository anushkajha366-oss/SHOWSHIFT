import { useMemo } from "react";

/** True when the browser can create a WebGL context. */
export function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    if (!gl) return false;
    // release the probe context immediately
    (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function useWebGLSupport(): boolean {
  return useMemo(() => (typeof document === "undefined" ? false : detectWebGL()), []);
}
