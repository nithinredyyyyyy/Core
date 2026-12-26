import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { tournaments, tournamentSchedules, type Event } from "../../data";
import { PageHeader, DataNotice, SectionHeading, EventList, Card } from "../ui";

import { fetchTournaments } from "../../utils/api";
import { useApiResource } from "../../hooks/useApiResource";

const pad = (value: number) => String(value).padStart(2, "0");

export function CalendarPage() {
  const { data } = useApiResource(fetchTournaments, tournaments);
  const [cursor, setCursor] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthName = cursor.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const prefix = year + "-" + pad(month + 1) + "-";
  const lastDay = new Date(year, month + 1, 0).getDate();
  const offset = (cursor.getDay() + 6) % 7;
  const monthEvents = data
    .flatMap((item) => {
      const stages = tournamentSchedules[item.id]?.filter(
        (stage) => stage.startDate,
      );
      const ranges = stages?.length
        ? stages
        : [{ stage: "", startDate: item.startDate, endDate: item.endDate }];
      return ranges.flatMap(({ stage, startDate, endDate }) => {
        if (!startDate) return [];
        const end = endDate || startDate;
        if (startDate > prefix + lastDay || end < prefix + "01") return [];
        const first = startDate.startsWith(prefix)
          ? Number(startDate.slice(8, 10))
          : 1;
        const last = end.startsWith(prefix)
          ? Number(end.slice(8, 10))
          : lastDay;
        const event: Event = {
          id: item.id,
          title: stage ? item.name + " / " + stage : item.name,
          day: first === last ? String(first) : first + "-" + last,
          month: monthName.slice(0, 3).toUpperCase(),
          meta: item.game + " / " + item.location,
          sourceUrl: item.sourceUrl ?? "",
        };
        return [{ first, last, event }];
      });
    })
    .sort((a, b) => a.first - b.first);
  const visibleEvents = monthEvents
    .filter(
      ({ first, last }) =>
        selectedDay === null || (first <= selectedDay && selectedDay <= last),
    )
    .map(({ event }) => event);
  return (
    <div className="page-content">
      <PageHeader
        eyebrow="PLAN YOUR SEASON"
        title="Event calendar"
        description="Browse upcoming BGMI and PUBG Mobile dates and open any event for details."
      />
      <DataNotice />
      <Card className="calendar-card">
        <div className="calendar-head">
          <button
            className="icon-button"
            onClick={() => {
              setCursor(new Date(year, month - 1, 1));
              setSelectedDay(null);
            }}

            aria-label="Previous month"
          >
            <ChevronLeft size={19} />
          </button>
          <h2>{monthName}</h2>
          <button
            className="icon-button"
            onClick={() => {
              setCursor(new Date(year, month + 1, 1));
              setSelectedDay(null);
            }}

            aria-label="Next month"
          >
            <ChevronRight size={19} />
          </button>
        </div>
        <div className="calendar-weekdays">
          {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className="calendar-grid">
          {Array.from({ length: 42 }, (_, index) => {
            const date = index - offset + 1;
            const shown = date > 0 && date <= lastDay;
            const dayHasEvent =
              shown &&
              monthEvents.some(
                ({ first, last }) => first <= date && date <= last,
              );
            const selected = shown && selectedDay === date;
            return (
              <button
                key={index}
                className={`${shown ? "" : "outside"}${selected ? " selected-day" : ""}${dayHasEvent ? " has-event" : ""}`}
                disabled={!shown}
                aria-pressed={selected}
                aria-label={
                  shown
                    ? `${monthName.split(" ")[0]} ${date}${dayHasEvent ? ", scheduled events" : ""}`
                    : undefined
                }
                onClick={() => shown && setSelectedDay(selected ? null : date)}
              >
                {shown
                  ? date
                  : date <= 0
                    ? new Date(year, month, 0).getDate() + date
                    : date - lastDay}
              </button>
            );
          })}
        </div>
        <div className="calendar-legend">
          <i /> Dates with scheduled events - select a day to filter
        </div>
      </Card>
      <SectionHeading
        title={
          selectedDay === null
            ? "This month"
            : `Events on ${monthName.split(" ")[0]} ${selectedDay}`
        }
        action={
          selectedDay !== null ? (
            <button
              className="text-link calendar-clear"
              onClick={() => setSelectedDay(null)}
            >
              Clear date
            </button>
          ) : (
            <span className="result-count">{monthName}</span>
          )
        }
      />
      {visibleEvents.length ? (
        <EventList items={visibleEvents} />
      ) : (
        <Card className="empty-state">
          <b>No events on this date</b>
          <p>Choose a marked date to see its tournament schedule.</p>
        </Card>
      )}
    </div>
  );
}
