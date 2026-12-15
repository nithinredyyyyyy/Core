import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { tournaments, events, type Tournament } from "../../data";
import { PageHeader, DataNotice, SectionHeading, Card, TournamentCard, EventList } from "../ui";

interface TournamentsPageProps {
  favorites: string[];
  toggleFavorite: (id: string) => void;
}

export function TournamentsPage({ favorites, toggleFavorite }: TournamentsPageProps) {
  const [filter, setFilter] = useState("All events");
  const [series, setSeries] = useState("All series");
  const [year, setYear] = useState("All years");
  const archiveYears = [
    ...new Set(
      tournaments
        .filter((item) => item.isArchiveEdition)
        .map((item) => item.archiveYear)
        .filter((item): item is string => Boolean(item)),
    ),
  ].sort((a, b) => Number(b) - Number(a));
  const items = tournaments.filter(
    (item) =>
      (filter === "All events" || item.status === filter) &&
      (series === "All series" || item.archiveSeries === series) &&
      (year === "All years" || item.archiveYear === year),
  );
  const seriesOptions = [
    "BGIS",
    "BMPS",
    "BGMS",
    "BMSD",
    "BMIC",
    "CEGC",
    "IN-KR",
    "PMGC",
    "PMWC",
  ];
  const visibleArchiveCount = items.filter(
    (item) => item.isArchiveEdition,
  ).length;
  const archiveSummary =
    year !== "All years"
      ? `${visibleArchiveCount} edition${visibleArchiveCount === 1 ? "" : "s"} · ${year}`
      : series !== "All series"
        ? `${visibleArchiveCount} ${series} edition${visibleArchiveCount === 1 ? "" : "s"}`
        : `${visibleArchiveCount} editions`;
  const statusOrder: Tournament["status"][] = [
    "Live now",
    "Upcoming",
    "Completed",
  ];
  const yearOf = (item: Tournament) =>
    item.archiveYear ??
    item.date.match(/\b(?:19|20)\d{2}\b/)?.[0] ??
    "Year not listed";
  const statuses =
    filter === "All events" ? statusOrder : [filter as Tournament["status"]];
  return (
    <div className="page-content">
      <PageHeader
        eyebrow="COMPETE · FOLLOW · REPEAT"
        title="Tournaments"
        description="The events, schedules and prize pools shaping the season."
        action={
          <Link className="button button-primary" to="/calendar">
            <CalendarDays size={16} />
            Browse calendar
          </Link>
        }
      />
      <DataNotice />
      <div className="archive-controls">
        <div className="filter-tabs">
          {["All events", "Upcoming", "Live now", "Completed"].map((label) => (
            <button
              key={label}
              onClick={() => setFilter(label)}
              className={filter === label ? "selected" : ""}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="archive-series-filter">
          <span>Series</span>
          <select
            value={series}
            onChange={(event) => setSeries(event.target.value)}
          >
            <option>All series</option>
            {seriesOptions.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="archive-series-filter">
          <span>Year</span>
          <select
            value={year}
            onChange={(event) => setYear(event.target.value)}
          >
            <option>All years</option>
            {archiveYears.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="archive-summary">
        <b>{archiveSummary}</b>
        <span>BGMI and PUBG Mobile tournament history</span>
      </div>
      {items.length ? (
        statuses.map((status) => {
          const statusItems = items.filter((item) => item.status === status);
          if (!statusItems.length) return null;
          const years = [...new Set(statusItems.map(yearOf))].sort(
            (a, b) => Number(b) - Number(a),
          );
          return (
            <section className="tournament-status-section" key={status}>
              <SectionHeading
                title={status}
                action={
                  <span className="tournament-section-count">
                    {statusItems.length}{" "}
                    {statusItems.length === 1 ? "event" : "events"}
                  </span>
                }
              />
              {years.map((eventYear) => (
                <div
                  className="tournament-year-group"
                  key={`${status}-${eventYear}`}
                >
                  <h3>{eventYear}</h3>
                  <div className="tournament-grid page-tournament-grid">
                    {statusItems
                      .filter((item) => yearOf(item) === eventYear)
                      .map((item) => (
                        <TournamentCard
                          key={item.id}
                          item={item}
                          favorite={favorites.includes(item.id)}
                          onFavorite={() => toggleFavorite(item.id)}
                        />
                      ))}
                  </div>
                </div>
              ))}
            </section>
          );
        })
      ) : (
        <Card className="empty-state">
          <b>No tournaments match these filters</b>
          <p>Choose another series or year.</p>
        </Card>
      )}
      <SectionHeading title="Event schedule" />
      <EventList items={events} />
    </div>
  );
}