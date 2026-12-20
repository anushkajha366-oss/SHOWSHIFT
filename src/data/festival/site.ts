import type { SiteLayout } from "@/types/festival";

/**
 * Walking network of the festival site. Nodes are venue ids plus the central plaza hub.
 * Both the 3D environment and the 2D fallback render this same graph.
 */
export const SITE: SiteLayout = {
  hub: { id: "hub-plaza", name: "Central Plaza", position: { x: 0, z: 2 } },
  paths: [
    { id: "path-hub-foundry", from: "hub-plaza", to: "ven-foundry", kind: "main", lengthMetres: 240 },
    { id: "path-hub-cobalt", from: "hub-plaza", to: "ven-cobalt", kind: "main", lengthMetres: 210 },
    { id: "path-hub-warehouse", from: "hub-plaza", to: "ven-warehouse", kind: "main", lengthMetres: 215 },
    { id: "path-hub-terrace", from: "hub-plaza", to: "ven-terrace", kind: "main", lengthMetres: 190 },
    { id: "path-hub-bigtop", from: "hub-plaza", to: "ven-bigtop", kind: "main", lengthMetres: 160 },
    { id: "path-hub-signal", from: "hub-plaza", to: "ven-signal", kind: "main", lengthMetres: 180 },
    { id: "path-foundry-cobalt", from: "ven-foundry", to: "ven-cobalt", kind: "link", lengthMetres: 300 },
    { id: "path-foundry-warehouse", from: "ven-foundry", to: "ven-warehouse", kind: "link", lengthMetres: 305 },
    { id: "path-cobalt-terrace", from: "ven-cobalt", to: "ven-terrace", kind: "link", lengthMetres: 270 },
    { id: "path-warehouse-signal", from: "ven-warehouse", to: "ven-signal", kind: "link", lengthMetres: 260 },
    { id: "path-terrace-bigtop", from: "ven-terrace", to: "ven-bigtop", kind: "link", lengthMetres: 230 },
    { id: "path-bigtop-signal", from: "ven-bigtop", to: "ven-signal", kind: "link", lengthMetres: 225 },
    { id: "path-hub-pulse", from: "hub-plaza", to: "ven-pulse", kind: "main", lengthMetres: 250 },
    { id: "path-hub-arcade", from: "hub-plaza", to: "ven-arcade", kind: "main", lengthMetres: 255 },
    { id: "path-hub-garden", from: "hub-plaza", to: "ven-garden", kind: "main", lengthMetres: 245 },
    { id: "path-hub-lab", from: "hub-plaza", to: "ven-lab", kind: "main", lengthMetres: 260 },
  ],
};
