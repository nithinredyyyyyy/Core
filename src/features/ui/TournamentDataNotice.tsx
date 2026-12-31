import { Sparkles } from "lucide-react";
import type { Tournament } from "../../data/tournament-types";
import { tournamentStatusLabel } from "../../utils/matchCenter";

const verificationCopy = {
  verified: "Verified",
  partially_verified: "Partially verified",
  pending_verification: "Verification pending",
} as const;

function formatVerifiedDate(value?: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(date);
}

export function TournamentDataNotice({ item }: { item: Tournament }) {
  const date = formatVerifiedDate(item.lastVerifiedAt);
  const status = item.dataStatus
    ? verificationCopy[item.dataStatus]
    : "Tournament data";

  return (
    <div className="data-notice tournament-data-notice" role="note">
      <Sparkles size={15} aria-hidden="true" />
      <div className="tournament-data-copy">
        <strong>{date ? `Event details verified ${date}` : status}</strong>
        <span>
          {tournamentStatusLabel(item)} · {item.name}
        </span>
      </div>
    </div>
  );
}
