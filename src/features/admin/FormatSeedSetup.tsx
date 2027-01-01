import { useState } from "react";

type Preview = {
  fields: {
    stage: string;
    teams: { id: string; name: string }[];
    expected: number;
  }[];
  blockers: string[];
  seed_plans: {
    stage: string;
    seeds: { team_id: string; seed_number: number }[];
  }[];
  preview_revision: string;
};
export function FormatSeedSetup({ tournamentId }: { tournamentId: string }) {
  const [preview, setPreview] = useState<Preview>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const submit = async (dry: boolean) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(
        `/api/admin/tournaments/${tournamentId}/format-seeds`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            preview: dry,
            expected_preview: dry ? undefined : preview?.preview_revision,
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) throw Error(data.error || "Seed setup unavailable");
      if (dry) setPreview(data);
      else {
        setPreview(undefined);
        setMessage(
          `${data.seeded_count} initial seeds saved. Transfers will be added by reviewed advancement.`,
        );
      }
    } catch (err) {
      setPreview(undefined);
      setError(err instanceof Error ? err.message : "Seed setup failed");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">Verified initial stage fields</h2>
        <p className="admin-form-hint">
          Review announced entrants against canonical team IDs. The 4 Vanguard
          transfers are not direct invites; they will be seeded from Gauntlet
          results. Seed slots are internal identifiers, not an official ranking.
        </p>
      </div>
      <div className="admin-card-body">
        <button
          type="button"
          className="admin-btn admin-btn-secondary"
          disabled={busy}
          onClick={() => void submit(true)}
        >
          Preview initial seeds
        </button>
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        {preview && (
          <>
            {preview.fields.map((field) => (
              <div key={field.stage}>
                <b>
                  {field.stage}: {field.teams.length}/{field.expected}{" "}
                  identities resolved
                </b>
                <p>{field.teams.map((team) => team.name).join(", ")}</p>
              </div>
            ))}
            {preview.blockers.length > 0 && (
              <>
                <p role="alert">
                  Review required before any seeds can be saved.
                </p>
                <ul>
                  {preview.blockers.map((blocker) => (
                    <li key={blocker}>{blocker}</li>
                  ))}
                </ul>
              </>
            )}
            <p>
              {preview.seed_plans.reduce(
                (sum, plan) => sum + plan.seeds.length,
                0,
              )}{" "}
              proposed new seed slots. No existing seed will be removed.
            </p>
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              disabled={busy || preview.blockers.length > 0}
              onClick={() => void submit(false)}
            >
              Record verified initial seeds
            </button>
          </>
        )}
      </div>
    </div>
  );
}
