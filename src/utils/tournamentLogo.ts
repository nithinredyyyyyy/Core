import type { Tournament } from "../data";

const knownTournamentLogos: Array<[RegExp, string]> = [
  [/\bpeacekeeper elite league\b|\bpel\b/i, "/assets/tournaments/pel.png"],
  [
    /\biesf\b|world esports championship/i,
    "/assets/tournaments/iesf-wec-2026.png",
  ],
  [
    /\bpmgo\b.*(?:season\s*2|s2)|global open.*(?:season\s*2|s2)/i,
    "/assets/tournaments/pmgo-2026-s2.png",
  ],
  [
    /\bpmgo\b.*(?:season\s*1|s1)|global open.*(?:season\s*1|s1)/i,
    "/assets/tournaments/pmgo-2026-s1.png",
  ],
  [/\bpmgo\b|global open/i, "/assets/tournaments/pmgo-global-dark.png"],
  [
    /\bbgis\b|battlegrounds mobile india series/i,
    "/assets/tournaments/bgis-2026.png",
  ],
  [/\bbmps\b|india pro series/i, "/assets/tournaments/bmps-2026.avif"],
  [/\bbgms\b|masters series/i, "/assets/tournaments/bgms-2026.avif"],
  [/\bbmsd\b|india showdown/i, "/assets/tournaments/bmsd-2026.avif"],
  [/\bbmic\b|international cup/i, "/assets/tournaments/bmic-2026.avif"],
  [
    /\bpmgc\b|pubg mobile global championship/i,
    "/assets/tournaments/pmgc-2026.webp",
  ],
  [/\bpmwc\b|world cup/i, "/assets/tournaments/pmwc.png"],
  [/\bcegc\b|chennai esports global championship/i, "/images/CEGC.png"],
  [/\bskyesports\b/i, "/images/Skyesports Championship 2026.png"],
  [/india.*korea|in-kr/i, "/images/in-kr.png"],
  [/macau invitational|pmmi/i, "/images/PMMI 2026.png"],
  [/google play arena/i, "/assets/tournaments/google-play-arena.avif"],
  [/\bbattlin\b/i, "/assets/tournaments/battlin.png"],
  [/\bjioblast\b|jio blast/i, "/assets/tournaments/jio-blast.png"],
];

/** Prefer the locally hosted, series-correct mark over stale or remote API URLs. */
export function getTournamentLogoUrl(item: Tournament): string | undefined {
  const identity = `${item.id} ${item.archiveSeries ?? ""} ${item.name}`;
  return (
    knownTournamentLogos.find(([pattern]) => pattern.test(identity))?.[1] ??
    item.logoUrl
  );
}

const knownSeriesThemes: Array<[RegExp, string]> = [
  [/\bbgis\b|battlegrounds mobile india series/i, "series-bgis"],
  [/\bbmps\b|india pro series/i, "series-bmps"],
  [/\bbgms\b|masters series/i, "series-bgms"],
  [/\bbmsd\b|india showdown/i, "series-bmsd"],
  [/\bbmic\b|international cup/i, "series-bmic"],
  [/\bpmgc\b|pubg mobile global championship/i, "series-pmgc"],
  [/\bpmwc\b|world cup/i, "series-pmwc"],
  [/\bpmgo\b|global open/i, "series-pmgo"],
  [/\bpeacekeeper elite league\b|\bpel\b/i, "series-pel"],
  [/\biesf\b|world esports championship/i, "series-iesf"],
  [/\bcegc\b|chennai esports global championship/i, "series-cegc"],
  [/\bskyesports\b/i, "series-skyesports"],
  [/india.*korea|in-kr/i, "series-inkr"],
  [/macau invitational|pmmi/i, "series-pmmi"],
  [/google play arena/i, "series-gpa"],
  [/\bbattlin\b/i, "series-battlin"],
  [/\bjioblast\b|jio blast/i, "series-jioblast"],
];

export function getTournamentSeriesTheme(item: Tournament): string {
  const identity = `${item.id} ${item.archiveSeries ?? ""} ${item.name}`;
  return (
    knownSeriesThemes.find(([pattern]) => pattern.test(identity))?.[1] ??
    "series-default"
  );
}

const knownSeriesMarks: Array<[RegExp, string]> = [
  [/\bbgis\b|battlegrounds mobile india series/i, "BGIS"],
  [/\bbmps\b|india pro series/i, "BMPS"],
  [/\bbgms\b|masters series/i, "BGMS"],
  [/\bbmsd\b|india showdown/i, "BMSD"],
  [/\bbmic\b|international cup/i, "BMIC"],
  [/\bpmwc\b|world cup/i, "PMWC"],
  [/\bpmgc\b|pubg mobile global championship/i, "PMGC"],
  [/\bpmgo\b|global open/i, "PMGO"],
  [/india.*korea|in-kr/i, "IN-KR"],
  [/\bcegc\b|chennai esports global championship/i, "CEGC"],
  [/\bpeacekeeper elite league\b|\bpel\b/i, "PEL"],
  [/macau invitational|pmmi/i, "PMMI"],
  [/google play arena/i, "GPA"],
];

export function getTournamentSeriesMark(item: Tournament): string {
  const identity = `${item.id} ${item.archiveSeries ?? ""} ${item.name}`;
  return (
    knownSeriesMarks.find(([pattern]) => pattern.test(identity))?.[1] ??
    item.mark ??
    item.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 4).toUpperCase()
  );
}
