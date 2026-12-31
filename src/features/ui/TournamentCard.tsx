import { Link } from "react-router-dom";
import {
  Heart,
  ArrowUpRight,
  CalendarDays,
  ArrowRight,
  Trophy,
} from "lucide-react";
import { type Tournament } from "../../data";
import { tournamentStatusLabel } from "../../utils/matchCenter";
import { Card } from "./Card";
import { TournamentLogo } from "./TournamentLogo";
import { archiveSeriesFullNames } from "../../data/archive-series";
import {
  getTournamentSeriesMark,
  getTournamentSeriesTheme,
} from "../../utils/tournamentLogo";

interface TournamentCardProps {
  item: Tournament;
  favorite: boolean;
  onFavorite: () => void;
  statusUnverified?: boolean;
}

export function TournamentCard({
  item,
  favorite,
  onFavorite,
  statusUnverified = false,
}: TournamentCardProps) {
  const displayStatus = statusUnverified
    ? "Status unverified"
    : tournamentStatusLabel(item);
  const archiveTitle = item.archiveSeries
    ? (archiveSeriesFullNames[item.archiveSeries] ?? item.editionLabel)
    : item.name;
  const seasonLabel =
    item.archiveSeries === "BGMS"
      ? item.editionLabel?.match(/Season\s+\d+/)?.[0]
      : undefined;
  return (
    <Card className="tournament-card">
      <div
        className={`game-banner ${getTournamentSeriesTheme(item)}`}
        data-watermark={getTournamentSeriesMark(item)}
      >
        <TournamentLogo item={item} size="normal" />
        <span>{item.game}</span>
        <button
          className={`heart-button${favorite ? " selected" : ""}`}
          onClick={onFavorite}
          aria-label={favorite ? "Remove favorite" : "Add favorite"}
        >
          <Heart size={17} fill={favorite ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="tournament-card-body">
        <Link className="tournament-title" to={`/tournaments/${item.id}`}>
          {item.isArchiveEdition ? (
            <span className="tournament-edition-heading">
              <b>{archiveTitle ?? item.name}</b>
              {seasonLabel && (
                <small className="edition-season">{seasonLabel}</small>
              )}
              <small className="edition-year">{item.archiveYear}</small>
            </span>
          ) : (
            item.name
          )}
          <ArrowUpRight size={15} />
        </Link>
        <div className="meta-line">
          <CalendarDays size={13} />
          {item.date}
        </div>
        {item.winner && (
          <div className="meta-line tournament-winner-line">
            <Trophy size={13} />
            <span>
              Winner: <b>{item.winner}</b>
            </span>
          </div>
        )}
        <div className="tournament-footer">
          <span
            className={`status-label status-${statusUnverified ? "unverified" : displayStatus.toLowerCase().replaceAll(" ", "-")}`}
          >
            <i />
            {displayStatus}
          </span>
          <span className="prize-value">
            {item.isArchiveEdition && item.winner ? item.winner : item.prize}
            <small>
              {item.isArchiveEdition && item.winner
                ? " champion"
                : " prize pool"}
            </small>
          </span>
        </div>
        <Link className="text-link" to={`/tournaments/${item.id}`}>
          View event details <ArrowRight size={13} />
        </Link>
      </div>
    </Card>
  );
}
