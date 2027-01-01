export const championshipId = "skyesports-championship-2026";
// Organizer graphics: https://pbs.twimg.com/media/HaXzmsHa0AAmpk0.jpg (format)
// https://pbs.twimg.com/media/HaXzmsyaoAADcen.jpg (rotation)
// https://pbs.twimg.com/media/HaXzmruboAA43wu.jpg and https://pbs.twimg.com/media/HaXzmssbcAARIuU.jpg (invites)
// Skyesports uses short tags that can identify different teams in other events.
const skyesportsEntrants: Record<string, string> = {
  GODL: "Godlike Esports",
  "iQOO OG": "Orangutan",
  OR: "Team Outrage",
  GENS: "Genesis",
  TAG: "Team Apex Gaming",
  NBE: "Nebula Esports",
  "iQOO RNTX": "Revenant XSpark",
  VE: "Vasista",
  "GOSOLO EG": "Epigrotive Gaming",
  "iQOO TT": "Team Tamilas",
  WF: "Wyld Fangs",
  TH: "Thunder Hawks",
  "GOSOLO HB": "Higg Boson",
  NAQSH: "Naqsh Esports",
  MYTH: "Myth Official",
  VR1: "VR1 Esports",
  VLTK: "Veltrik",
  GOSOLORC: "Rapid Chaos Esports",
  "GOSOLO RC": "Rapid Chaos Esports",
  ZA: "Zero Ark Official",
  AX: "Team Aryan",
  LEFP: "Learn From Past",
  TA: "Team Areeb",
  GOSOLOHB: "Higgboson Esports",
  GG: "GG Esports",
  CRQ: "Crux Requiem",
  "IQOO OG": "Orangutan",
  IQOO8BIT: "8Bit",
  "REALME TAG": "Team Apex Gaming",
  SNT: "Santa Esports",
  K9: "K9 Esports",
  USG: "Unsigned Esports",
};

const printed: Record<string, string> = {
  "iQOO RNTX": "IQOORNTX",
  "GOSOLO EG": "GOSOLOEG",
};
export function entrantLabel(event: string, key: string) {
  return event === championshipId ? (printed[key] ?? key.toUpperCase()) : key;
}
export function entrantTeam(event: string, key: string) {
  return event === championshipId ? (skyesportsEntrants[key] ?? key) : key;
}
export const championshipFormat =
  "The Gauntlet sends its top 12 to The Conquest and its bottom four to The Vanguard, joining 12 invites. The Vanguard sends its top four to The Conquest. The bottom 12 from The Vanguard join the bottom four from The Conquest in The Final Survival. Its top four join the top 12 from The Conquest in The Grand Finals under the Smash Rule.";
export const rotation =
  "Rondo / Erangel / Erangel / Erangel / Miramar / Miramar";

export function officialStage(event: string, stage: string) {
  return event === championshipId
    ? stage.replaceAll("Grand Finale", "Grand Finals")
    : stage;
}
