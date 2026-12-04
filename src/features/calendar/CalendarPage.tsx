import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { events, type Event } from "../../data";
import { PageHeader, DataNotice, SectionHeading, EventList, Card } from "../ui";

function eventOccursOnDay(event: Event, day: number, month: number) {
  const numbers = event.day.match(/\d+/g)?.map(Number) ?? [];
  const start = numbers[0];
  const end = numbers[1] ?? start;
  if (!start) return false;
  if (month === 10)
    return (
      event.month.includes("NOV") &&
      day >= start &&
      (event.month.includes("DEC") ? day <= 30 : day <= end)
    );
  return (
    event.month.includes("DEC") &&
    (end < start ? day >= 1 && day <= end : day >= start && day <= end)
  );
}

export function CalendarPage() {
  const [month, setMonth] = useState(10);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const monthName = month === 10 ? "November 2026" : "December 2026";
  const monthEvents = events.filter((event) =>
    month === 10 ? event.month.includes("NOV") : event.month.includes("DEC"),
  );
  const visibleEvents =
    selectedDay === null
      ? monthEvents
      : monthEvents.filter((event) =>
          eventOccursOnDay(event, selectedDay, month),
        );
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
              setMonth(10);
              setSelectedDay(null);
            }}
            disabled={month === 10}
            aria-label="Previous month"
          >
            <ChevronLeft size={19} />
          </button>
          <h2>{monthName}</h2>
          <button
            className="icon-button"
            onClick={() => {
              setMonth(11);
              setSelectedDay(null);
            }}
            disabled={month === 11}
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
            const offset = month === 10 ? 6 : 1;
            const lastDay = month === 10 ? 30 : 31;
            const date = index - offset + 1;
            const shown = date > 0 && date <= lastDay;
            const dayHasEvent =
              shown &&
              monthEvents.some((event) => eventOccursOnDay(event, date, month));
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
                    ? month === 10
                      ? 31 + date
                      : 30 + date
                    : date - lastDay}
              </button>
            );
          })}
        </div>
        <div className="calendar-legend">
          <i /> Dates with scheduled events · select a day to filter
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