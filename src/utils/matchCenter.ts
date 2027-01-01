import type { Tournament } from "../data";
import { eventRanges } from "./eventSchedule";

export type MatchCenterFilter = "today" | "live" | "upcoming";

export function indiaDateKey(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value;
  return [part("year"), part("month"), part("day")].join("-");
}

// A tournament-level live flag can span rest days. Named stage dates are
// the known schedule, not evidence that an individual match is underway.
function validEventRanges(tournament: Tournament) {
  return eventRanges(tournament)
    .filter((r) => {
      const start = r.startDate?.slice(0, 10);
      const end = (r.endDate || r.startDate)?.slice(0, 10);
      return Boolean(
        start &&
        end &&
        /^\d{4}-\d{2}-\d{2}$/.test(start) &&
        /^\d{4}-\d{2}-\d{2}$/.test(end) &&
        Number.isFinite(Date.parse(start)) &&
        Number.isFinite(Date.parse(end)) &&
        start <= end,
      );
    })
    .map(({ stage, startDate, endDate }) => ({
      tournament,
      stage,
      start: startDate!.slice(0, 10),
      end: (endDate || startDate!).slice(0, 10),
    }));
}

export function eventStageTiming(tournament: Tournament, today: string) {
  const stages = validEventRanges(tournament)
    .filter((range) => range.stage)
    .sort((a, b) => a.start.localeCompare(b.start));
  return {
    hasStages: stages.length > 0,
    active: stages.find((range) => range.start <= today && today <= range.end),
    next: stages.find((range) => range.start > today),
    hasPast: stages.some((range) => range.end < today),
  };
}

// Keep an active tournament discoverable without implying a game is live
// during a scheduled break. Its stored status remains unchanged.
export function tournamentStatusLabel(
  tournament: Tournament,
  today?: string,
): string {
  if (tournament.status === "Live now") {
    const timing = eventStageTiming(tournament, today ?? indiaDateKey());
    if (timing.hasPast && timing.next && !timing.active)
      return "Between stages";
  }
  return tournament.status ?? "—";
}

export function isEventLiveToday(tournament: Tournament, today: string) {
  if (tournament.status !== "Live now" || !tournament.feedStatusVerified)
    return false;
  const timing = eventStageTiming(tournament, today);
  return !timing.hasStages || Boolean(timing.active);
}

export function matchCenterEvents(
  items: Tournament[],
  filter: MatchCenterFilter,
  today: string,
  liveVerified: boolean,
) {
  if (filter === "live" && !liveVerified) return [];
  const rows = items.flatMap((tournament) => {
    const ranges = validEventRanges(tournament);
    if (filter === "live") {
      if (!isEventLiveToday(tournament, today)) return [];
      const active = ranges.filter((r) => r.start <= today && today <= r.end);
      // A live event-level status is not proof that a particular game is live.
      return active.length
        ? active
        : [{ tournament, stage: "", start: "", end: "" }];
    }
    if (filter === "today")
      return ranges.filter((r) => r.start <= today && today <= r.end);
    return tournament.status === "Completed"
      ? []
      : ranges.filter((r) => r.start > today);
  });
  return rows.sort(
    (a, b) =>
      a.start.localeCompare(b.start) ||
      a.tournament.name.localeCompare(b.tournament.name),
  );
}
