/** Imperative camera controls exposed by both the 3D scene and the 2D map. */
export interface ViewApi {
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
}
