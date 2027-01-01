import { useState } from "react";
import type { SmashOutcome } from "../../lib/seeding/smash";

export function SmashPreview({
  tournamentId,
  stageId,
}: {
  tournamentId: string;
  stageId: string;
}) {
  const [result, setResult] = useState<
    SmashOutcome & { championName?: string; eligibleNames: string[] }
  >();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function preview() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/admin/tournaments/${tournamentId}/smash-preview`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stage_id: stageId }),
        },
      );
      const data = await response.json();
      if (!response.ok) throw Error(data.error || "Smash preview unavailable");
      setResult(data.outcome);
    } catch (err) {
      setResult(undefined);
      setError(err instanceof Error ? err.message : "Smash preview failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <button
        type="button"
        className="admin-btn admin-btn-secondary"
        disabled={busy}
        onClick={() => void preview()}
      >
        Preview Smash outcome
      </button>
      {error && <p role="alert">{error}</p>}
      {result && (
        <div role="status">
          <p>
            {result.played} completed matches. {result.message}
          </p>
          {result.threshold != null && (
            <p>
              Smash Point: {result.threshold}. Eligible:{" "}
              {result.eligibleNames.join(", ") || "None"}.
            </p>
          )}
          {result.status === "champion" && (
            <p>
              Calculated champion: {result.championName ?? result.champion} (
              {result.method}). Preview only; official championship result has
              not been published.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
