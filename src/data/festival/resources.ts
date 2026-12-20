import type { Resource, ResourceCategory } from "@/types/festival";

function r(
  _order: number,
  slug: string,
  name: string,
  category: ResourceCategory,
  unit: string,
  totalQuantity: number,
  homeBase = "Central Depot",
): Resource {
  return { id: `res-${slug}`, name, category, unit, totalQuantity, homeBase };
}

export const RESOURCES: Resource[] = [
  r(1, "line-array", "Line-array speaker cabinet", "audio", "cabinets", 170),
  // Synthetic inventory sized above the maximum concurrent demand in the published event riders (60 stacks).
  r(2, "sub", "Subwoofer stack", "audio", "stacks", 66),
  r(3, "foh", "FOH mixing console", "audio", "consoles", 10),
  r(4, "wedge", "Monitor wedge", "audio", "wedges", 72),
  r(5, "mic", "Wireless microphone kit", "audio", "kits", 40),
  r(6, "moving-head", "Moving-head fixture", "lighting", "fixtures", 280),
  // Synthetic inventory sized above the maximum concurrent demand in the published event riders (16 units).
  r(7, "laser", "Laser projector", "lighting", "units", 18),
  r(8, "led", "LED video panel", "video", "panels", 420),
  r(9, "truss", "Truss section", "staging", "sections", 220),
  r(10, "deck", "Stage deck module", "staging", "modules", 120),
  r(11, "generator", "Generator, 100 kVA", "power", "units", 12),
  r(12, "distro", "Power distribution unit", "power", "units", 44),
  r(13, "cdj", "DJ booth rig", "backline", "rigs", 8),
  r(14, "drum", "Drum kit", "backline", "kits", 6),
  r(15, "amp", "Amp rig", "backline", "rigs", 16),
  r(16, "barrier", "Crowd barrier section", "safety", "sections", 480),
  r(17, "firstaid", "First-aid station", "safety", "stations", 12),
  r(18, "radio", "Radio handset", "comms", "handsets", 140),
  r(19, "cart", "Utility cart", "transport", "carts", 14),
];
