import { useState } from "react";
import { type Tournament } from "../../data";

interface TournamentLogoProps {
  item: Tournament;
  size?: "normal" | "large";
}

export function TournamentLogo({ item, size = "normal" }: TournamentLogoProps) {
  const [failed, setFailed] = useState(false);
  const dimensions = size === "large" ? 92 : 40;
  return (
    <span
      className={`tournament-logo tournament-logo-${size} ${item.color}`}
      aria-label={`${item.name} logo`}
    >
      {item.logoUrl && !failed ? (
        <img
          src={item.logoUrl}
          alt={`${item.name} logo`}
          width={dimensions}
          height={dimensions}
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : null}
      {(!item.logoUrl || failed) && (
        <span className="tournament-logo-fallback">
          {item.mark}
        </span>
      )}
    </span>
  );
}