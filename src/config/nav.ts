import {
  Home,
  Trophy,
  Users,
  Activity,
  Calculator,
  Target,
  Newspaper,
  CalendarDays,
} from "lucide-react";

export interface NavItem {
  label: string;
  to: string;
  icon: typeof Home;
}

export const nav: NavItem[] = [
  { label: "Home", to: "/", icon: Home },
  { label: "Tournaments", to: "/tournaments", icon: Trophy },
  { label: "Teams", to: "/teams", icon: Users },
  { label: "Rankings", to: "/rankings", icon: Activity },
  { label: "Points", to: "/points", icon: Calculator },
  { label: "Pick'ems", to: "/pickems", icon: Target },
  { label: "News", to: "/news", icon: Newspaper },
  { label: "Calendar", to: "/calendar", icon: CalendarDays },
];

export const archiveSeriesFullNames: Record<string, string> = {
  PMWC: "PUBG Mobile World Cup",
  PMGC: "PUBG Mobile Global Championship",
  BGIS: "Battlegrounds Mobile India Series",
  CEGC: "Chennai Esports Global Championship",
  BMPS: "Battlegrounds Mobile India Pro Series",
  BMSD: "Battlegrounds Mobile India Showdown",
  BMIC: "Battlegrounds Mobile India International Cup",
  BGMS: "Battlegrounds Mobile India Masters Series",
  "IN-KR": "India – Korea Invitational",
};
