import { officialStage } from "../data/skyesports2026";
import { tournamentSchedules, type Tournament, type Event } from "../data";

export function dateKey(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function eventRanges(item: Tournament) {
  const stages = tournamentSchedules[item.id]?.filter((s) => s.startDate);
  return stages?.length
    ? stages.map((s) => ({ ...s, stage: officialStage(item.id, s.stage) }))
    : [{ stage: "", startDate: item.startDate, endDate: item.endDate }];
}
export function upcomingSchedule(
  items: Tournament[],
  today = dateKey(new Date()),
): Event[] {
  return items
    .filter((t) => t.status !== "Completed")
    .flatMap((item) =>
      eventRanges(item).flatMap(({ stage, startDate, endDate }) => {
        if (!startDate) return [];
        const start = startDate.slice(0, 10);
        const end = (endDate || start).slice(0, 10);
        if (end < today) return [];
        const first = new Date(start + "T12:00:00"),
          last = new Date(end + "T12:00:00");
        if (!Number.isFinite(+first) || !Number.isFinite(+last)) return [];
        const month = (d: Date) =>
          d.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
        return [
          {
            start,
            id: item.id,
            day:
              String(first.getDate()) +
              (start === end ? "" : "-" + last.getDate()),
            month:
              month(first) +
              (month(first) === month(last) ? "" : "-" + month(last)),
            title: stage ? item.name + " / " + stage : item.name,
            meta: item.game + " / " + item.location,
            sourceUrl: item.sourceUrl ?? "",
          },
        ];
      }),
    )
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, 3);
}
