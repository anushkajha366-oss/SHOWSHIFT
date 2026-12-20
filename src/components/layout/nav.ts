export interface NavItem {
  to: string;
  code: string;
  label: string;
  caption: string;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/", code: "00", label: "Landing", caption: "Gate" },
  { to: "/command", code: "01", label: "Command", caption: "Ops desk" },
  { to: "/festival", code: "02", label: "Festival", caption: "Site view" },
];
