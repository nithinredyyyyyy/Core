import { useState } from "react";
import { type Tournament } from "../../data";
import { getTournamentLogoUrl } from "../../utils/tournamentLogo";

interface TournamentLogoProps {
  item: Tournament;
  size?: "normal" | "large";
}

export function TournamentLogo({ item, size = "normal" }: TournamentLogoProps) {
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);
  const dimensions = size === "large" ? 92 : 40;
  const logoUrl = getTournamentLogoUrl(item);
  const failed = failedLogoUrl === logoUrl;
  const fallbackMark = item.mark?.trim() || item.name
    .replace(/\b(20\d{2})\b/g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <span
      className={`tournament-logo tournament-logo-${size} tournament-logo-${item.id} ${logoUrl?.includes("pmgo-2026-s2") ? "tournament-logo-pmgo-pak" : ""} ${item.color}`}
      aria-label={`${item.name} logo`}
    >
      {logoUrl && !failed ? (
        <img
          src={logoUrl}
          alt={`${item.name} logo`}
          width={dimensions}
          height={dimensions}
          loading={size === "large" ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailedLogoUrl(logoUrl ?? null)}
        />
      ) : null}
      {(!logoUrl || failed) && (
        <span className="tournament-logo-fallback">{fallbackMark}</span>
      )}
    </span>
  );
}
