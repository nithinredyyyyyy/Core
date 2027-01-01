import { SmashPreview } from "./SmashPreview";
import { FormatSeedSetup } from "./FormatSeedSetup";
import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  BGMI_STAGE_TIES,
  formatPreset,
  stageKey,
  validateRankRanges,
} from "../../lib/seeding/formatProgression";
import type { ConditionType, TieBreaker } from "../../lib/seeding/types";
import {
  ArrowLeft,
  Loader2,
  Plus,
  Trash2,
  Save,
  Play,
  RefreshCw,
} from "lucide-react";

interface Stage {
  id: string;
  stage_name: string;
  display_order?: number;
}
interface Group {
  id: string;
  group_name: string;
  stage_id?: string;
  display_order?: number;
}
interface Advancement {
  team_id: string;
  team_name: string;
  rank: number;
  to_stage?: string;
}

export function AdminProgression() {
  const { id } = useParams<{ id: string }>();
  const tournamentId = id ?? "";

  const [stages, setStages] = useState<Stage[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [draftRules, setDraftRules] = useState<
    {
      id?: string;
      wildcard_count?: number;
      from_stage_id: string;
      to_stage_id: string;
      advance_count: number;
      condition_type: ConditionType;
      group_id: string | null;
      rank_start?: number | null;
      expected_teams?: number | null;
      destination_teams?: number | null;
      matches_per_team?: number | null;
      tie_breakers: TieBreaker[] | null;
    }[]
  >([]);
  const [newRule, setNewRule] = useState({
    from_stage_id: "",
    to_stage_id: "",
    advance_count: 1,
    condition_type: "top_n" as ConditionType,
    group_id: null as string | null,
    rank_start: 1,
    expected_teams: 0,
    destination_teams: 0,
    matches_per_team: 0,
    tie_breakers: null as TieBreaker[] | null,
  });
  const [previewRevisions, setPreviewRevisions] = useState<
    Record<string, string>
  >({});
  const [running, setRunning] = useState<string | null>(null);
  const [runResults, setRunResults] = useState<{
    [stageId: string]: Advancement[];
  }>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [stagesRes, groupsRes, rulesRes] = await Promise.all([
        fetch(`/api/admin/tournaments/${tournamentId}/stages`, {
          credentials: "include",
        }),
        fetch(`/api/admin/tournaments/${tournamentId}/groups`, {
          credentials: "include",
        }),
        fetch(`/api/admin/tournaments/${tournamentId}/progression`, {
          credentials: "include",
        }),
      ]);

      if (!stagesRes.ok || !groupsRes.ok || !rulesRes.ok) {
        throw new Error("Failed to load progression data");
      }

      const stagesData = await stagesRes.json();
      const groupsData = await groupsRes.json();
      const rulesData = await rulesRes.json();

      setStages(
        (stagesData.stages ?? []).sort(
          (a: Stage, b: Stage) =>
            (a.display_order ?? 0) - (b.display_order ?? 0),
        ),
      );
      setGroups(
        (groupsData.groups ?? []).sort(
          (a: Group, b: Group) =>
            (a.display_order ?? 0) - (b.display_order ?? 0),
        ),
      );
      setRemovedIds([]);
      setPreviewRevisions({});
      setDraftRules(
        (rulesData.progression_rules ?? rulesData.rules ?? []).map(
          (r: any) => ({
            id: r.id,
            wildcard_count: r.wildcard_count,
            from_stage_id: r.from_stage_id,
            to_stage_id: r.to_stage_id,
            advance_count: r.advance_count,
            condition_type: r.condition_type,
            group_id: r.group_id ?? null,
            rank_start: r.rank_start ?? null,
            expected_teams: r.expected_teams ?? null,
            destination_teams: r.destination_teams ?? null,
            matches_per_team: r.matches_per_team ?? null,
            tie_breakers: r.tie_breakers ?? null,
          }),
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load progression data",
      );
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount/ID change
    loadData();
  }, [tournamentId, loadData]);

  const updateNewRule = (field: string, value: any) => {
    setNewRule((prev) => ({
      ...prev,
      [field]: value,
      ...(["from_stage_id", "condition_type"].includes(field)
        ? { group_id: null }
        : {}),
    }));
  };

  const addRule = () => {
    if (!newRule.from_stage_id || !newRule.to_stage_id) {
      setError("Select both stages");
      return;
    }
    if (newRule.from_stage_id === newRule.to_stage_id) {
      setError("From and to stages must differ");
      return;
    }
    if (newRule.advance_count < 1) {
      setError("Advance count must be positive");
      return;
    }
    if (
      ["top_n_by_group", "top_n_by_group_plus_wildcards"].includes(
        newRule.condition_type,
      ) &&
      !newRule.group_id
    ) {
      setError("Select a group for top_n_by_group");
      return;
    }
    const duplicate = draftRules.some(
      (r) =>
        r.from_stage_id === newRule.from_stage_id &&
        r.to_stage_id === newRule.to_stage_id &&
        r.group_id === newRule.group_id,
    );
    if (duplicate) {
      setError("A rule for this stage pair and group already exists");
      return;
    }
    const rankErrors = validateRankRanges([...draftRules, newRule]);
    if (rankErrors.length) {
      setError(rankErrors[0]);
      return;
    }
    const draft =
      newRule.condition_type === "rank_range"
        ? newRule
        : {
            ...newRule,
            rank_start: null,
            expected_teams: null,
            destination_teams: null,
            matches_per_team: null,
            tie_breakers: null,
          };
    setDraftRules((prev) => [...prev, draft]);
    setPreviewRevisions({});
    setNewRule({
      from_stage_id: "",
      to_stage_id: "",
      advance_count: 1,
      condition_type: "top_n",
      group_id: null,
      rank_start: 1,
      expected_teams: 0,
      destination_teams: 0,
      matches_per_team: 0,
      tie_breakers: null,
    });
    setError("");
  };

  const removeDraftRule = (index: number) => {
    const savedId = draftRules[index]?.id;
    if (savedId) setRemovedIds((ids) => [...ids, savedId]);
    setPreviewRevisions({});
    setDraftRules((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setError("");
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/tournaments/${tournamentId}/progression`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            rules: draftRules,
            removed_rule_ids: removedIds,
          }),
        },
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save progression rules");
      }
      setSuccess("Progression rules saved");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save progression rules",
      );
    } finally {
      setSaving(false);
    }
  };

  const runAdvancement = async (stageId: string, preview = false) => {
    if (removedIds.length || draftRules.some((rule) => !rule.id)) {
      setError("Save pending rule changes before computing advancement");
      return;
    }
    setRunning(stageId);
    try {
      const res = await fetch(
        `/api/admin/tournaments/${tournamentId}/advance`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            stage_id: stageId,
            preview,
            expected_preview: preview ? undefined : previewRevisions[stageId],
          }),
        },
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Advancement failed");
      }
      const data = await res.json();
      setRunResults((prev) => ({
        ...prev,
        [stageId]:
          data.advanced?.flatMap(
            (a: { teams: Advancement[]; to_stage: string }) =>
              a.teams.map((team) => ({ ...team, to_stage: a.to_stage })),
          ) ?? [],
      }));
      setPreviewRevisions((prev) => ({
        ...prev,
        [stageId]: preview ? (data.preview_revision ?? "") : "",
      }));
      setSuccess(
        preview
          ? "Preview ready. No records were written."
          : `Advancement recorded. ${data.seeded_count ?? 0} new destination seeds saved.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Advancement failed");
    } finally {
      setRunning(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-form-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading progression data...</p>
      </div>
    );
  }

  return (
    <div className="admin-progression-page">
      <div className="admin-page-header">
        <Link
          to={`/admin/tournaments/${tournamentId}/edit`}
          className="admin-back-link"
        >
          <ArrowLeft size={20} />
          Back to Tournament
        </Link>
        <h1 className="admin-page-title">
          <Play size={22} aria-hidden="true" />
          Progression
        </h1>
        <p className="admin-page-subtitle">
          Define how teams advance between stages, then compute advancement from
          published match results.
        </p>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error">
          <Trash2 size={20} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="admin-alert admin-alert-success">
          <Save size={20} />
          <span>{success}</span>
        </div>
      )}

      {tournamentId === "skyesports-championship-2026" && (
        <FormatSeedSetup tournamentId={tournamentId} />
      )}
      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Add Progression Rule</h2>
          <p className="admin-form-hint">
            top_n advances the best N teams; top_n_by_group advances the best N
            teams within the chosen group; rank ranges select explicit ranks
            from the full field and require completed matches and verified
            seeds; manual requires admin entry.
          </p>
        </div>
        <div className="admin-card-body">
          {formatPreset(tournamentId, stages) && !draftRules.length && (
            <button
              type="button"
              className="admin-btn admin-btn-secondary"
              onClick={() => {
                const preset = formatPreset(tournamentId, stages);
                if (preset) {
                  setDraftRules(
                    preset.map((rule) => ({
                      ...rule,
                      wildcard_count: rule.wildcard_count ?? undefined,
                    })),
                  );
                  setPreviewRevisions({});
                  setSuccess(
                    "Verified Skyesports rank rules loaded. Review and save before previewing.",
                  );
                }
              }}
            >
              Load verified Skyesports format
            </button>
          )}
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label htmlFor="progression-from-stage" className="admin-label">
                From Stage
              </label>
              <select
                id="progression-from-stage"
                className="admin-select"
                value={newRule.from_stage_id}
                onChange={(e) => updateNewRule("from_stage_id", e.target.value)}
              >
                <option value="">Select from stage</option>
                {stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.stage_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-form-group">
              <label htmlFor="progression-to-stage" className="admin-label">
                To Stage
              </label>
              <select
                id="progression-to-stage"
                className="admin-select"
                value={newRule.to_stage_id}
                onChange={(e) => updateNewRule("to_stage_id", e.target.value)}
              >
                <option value="">Select to stage</option>
                {stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.stage_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-form-group">
              <label
                htmlFor="progression-advance-count"
                className="admin-label"
              >
                Advance Count
              </label>
              <input
                id="progression-advance-count"
                type="number"
                min="1"
                className="admin-select"
                value={newRule.advance_count}
                onChange={(e) =>
                  updateNewRule("advance_count", parseInt(e.target.value) || 1)
                }
              />
            </div>
            <div className="admin-form-group">
              <label htmlFor="progression-condition" className="admin-label">
                Condition
              </label>
              <select
                id="progression-condition"
                className="admin-select"
                value={newRule.condition_type}
                onChange={(e) =>
                  updateNewRule("condition_type", e.target.value)
                }
              >
                <option value="top_n">Top N (stage standings)</option>
                <option value="rank_range">Verified overall rank range</option>
                <option value="top_n_by_group">
                  Top N from selected group
                </option>
                <option value="top_n_by_group_plus_wildcards">
                  Selected group + extra wildcards
                </option>
                <option value="cross_group_wildcards">
                  Cross-group wildcards
                </option>
                <option value="manual">Manual</option>
              </select>
            </div>
            {newRule.condition_type === "rank_range" && (
              <>
                <div className="admin-form-group">
                  <label
                    htmlFor="progression-rank-start"
                    className="admin-label"
                  >
                    First qualifying rank
                  </label>
                  <input
                    id="progression-rank-start"
                    type="number"
                    min="1"
                    className="admin-select"
                    value={newRule.rank_start || ""}
                    onChange={(e) =>
                      updateNewRule("rank_start", Number(e.target.value))
                    }
                  />
                </div>
                <div className="admin-form-group">
                  <label
                    htmlFor="progression-expected-teams"
                    className="admin-label"
                  >
                    Verified full field size
                  </label>
                  <input
                    id="progression-expected-teams"
                    type="number"
                    min="1"
                    className="admin-select"
                    value={newRule.expected_teams || ""}
                    onChange={(e) =>
                      updateNewRule("expected_teams", Number(e.target.value))
                    }
                  />
                </div>
                <div className="admin-form-group">
                  <label
                    htmlFor="progression-destination-teams"
                    className="admin-label"
                  >
                    Verified destination field size
                  </label>
                  <input
                    id="progression-destination-teams"
                    type="number"
                    min="1"
                    className="admin-select"
                    value={newRule.destination_teams || ""}
                    onChange={(e) =>
                      updateNewRule("destination_teams", Number(e.target.value))
                    }
                  />
                </div>
                <div className="admin-form-group">
                  <label
                    htmlFor="progression-matches-per-team"
                    className="admin-label"
                  >
                    Published matches required per team
                  </label>
                  <input
                    id="progression-matches-per-team"
                    type="number"
                    min="1"
                    className="admin-select"
                    value={newRule.matches_per_team || ""}
                    onChange={(e) =>
                      updateNewRule("matches_per_team", Number(e.target.value))
                    }
                  />
                </div>
                <div className="admin-form-group">
                  <label htmlFor="progression-ties" className="admin-label">
                    Confirmed tie-breaker order
                  </label>
                  <select
                    id="progression-ties"
                    className="admin-select"
                    value={newRule.tie_breakers?.length ? "bgmi" : ""}
                    onChange={(e) =>
                      updateNewRule(
                        "tie_breakers",
                        e.target.value === "bgmi" ? BGMI_STAGE_TIES : null,
                      )
                    }
                  >
                    <option value="">Select only if verified</option>
                    <option value="bgmi">
                      Wins, placement points, finishes, last match placement
                    </option>
                  </select>
                </div>
              </>
            )}
            {["top_n_by_group", "top_n_by_group_plus_wildcards"].includes(
              newRule.condition_type,
            ) && (
              <div className="admin-form-group">
                <label htmlFor="progression-group" className="admin-label">
                  Group
                </label>
                <select
                  id="progression-group"
                  className="admin-select"
                  value={newRule.group_id ?? ""}
                  onChange={(e) =>
                    updateNewRule("group_id", e.target.value || null)
                  }
                >
                  <option value="">Select group</option>
                  {groups
                    .filter((g) => g.stage_id === newRule.from_stage_id)
                    .map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.group_name}
                      </option>
                    ))}
                </select>
              </div>
            )}
          </div>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={addRule}
            disabled={!newRule.from_stage_id || !newRule.to_stage_id || saving}
          >
            <Plus size={18} />
            Add Rule
          </button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Progression Rules</h2>
        </div>
        <div className="admin-card-body">
          {draftRules.length === 0 ? (
            <div className="admin-empty">
              <p>No progression rules defined yet.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>From → To</th>
                    <th style={{ width: "140px" }}>Condition</th>
                    <th style={{ width: "120px" }}>Group</th>
                    <th style={{ width: "100px" }}>Advance</th>
                    <th style={{ width: "180px" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {draftRules.map((r, index) => {
                    const from = stages.find((s) => s.id === r.from_stage_id);
                    const to = stages.find((s) => s.id === r.to_stage_id);
                    const group = groups.find((g) => g.id === r.group_id);
                    return (
                      <tr key={index}>
                        <td>
                          <span>
                            {from ? from.stage_name : r.from_stage_id}
                          </span>
                          <span className="admin-text-muted"> → </span>
                          <span>{to ? to.stage_name : r.to_stage_id}</span>
                        </td>
                        <td>
                          {r.condition_type === "rank_range"
                            ? `Ranks ${r.rank_start}–${(r.rank_start ?? 1) + r.advance_count - 1} · ${r.expected_teams} source / ${r.destination_teams} destination teams · ${r.matches_per_team} matches/team`
                            : r.condition_type.replace(/_/g, " ")}
                        </td>
                        <td>{group ? group.group_name : "—"}</td>
                        <td>{r.advance_count}</td>
                        <td>
                          <button
                            type="button"
                            className="admin-action-btn delete"
                            onClick={() => removeDraftRule(index)}
                            title="Remove"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Compute Advancement</h2>
          <p className="admin-form-hint">
            Runs published match results through the progression rules above and
            records which teams advance to the next stage.
          </p>
        </div>
        <div className="admin-card-body">
          <div className="admin-form-row">
            {stages.map((s) => {
              const hasRules = draftRules.some((r) => r.from_stage_id === s.id);
              const results = runResults[s.id];
              const smash =
                tournamentId === "skyesports-championship-2026" &&
                stageKey(s.stage_name) === "grand finals";
              const range = draftRules.some(
                (r) =>
                  r.from_stage_id === s.id && r.condition_type === "rank_range",
              );
              return (
                <div
                  key={s.id}
                  className="admin-form-group admin-form-group-full"
                >
                  <label className="admin-label">{s.stage_name}</label>
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      alignItems: "center",
                    }}
                  >
                    {smash && (
                      <SmashPreview
                        tournamentId={tournamentId}
                        stageId={s.id}
                      />
                    )}
                    {!hasRules && !smash && (
                      <span className="admin-text-muted">No rules defined</span>
                    )}
                    {hasRules && (
                      <>
                        <button
                          type="button"
                          className="admin-btn admin-btn-primary"
                          aria-label={
                            (range
                              ? "Preview qualification for "
                              : "Compute advancement for ") + s.stage_name
                          }
                          onClick={() => runAdvancement(s.id, range)}
                          disabled={running === s.id || saving}
                        >
                          {running === s.id ? (
                            <Loader2 className="spin" size={18} />
                          ) : (
                            <Play size={18} />
                          )}
                          {range ? "Preview qualification" : "Compute"}
                        </button>
                        {range && (
                          <button
                            type="button"
                            className="admin-btn admin-btn-primary"
                            disabled={
                              running === s.id ||
                              saving ||
                              !previewRevisions[s.id]
                            }
                            onClick={() => runAdvancement(s.id)}
                          >
                            Record advancement and seed next stage
                          </button>
                        )}
                        {results && (
                          <div
                            style={{
                              marginLeft: "10px",
                              fontSize: "13px",
                              color: "#333",
                            }}
                          >
                            {results.length === 0
                              ? "No teams advanced"
                              : results
                                  .map(
                                    (t) =>
                                      ` #${t.rank} ${t.team_name}${t.to_stage ? " → " + (stages.find((stage) => stage.id === t.to_stage)?.stage_name ?? t.to_stage) : ""}`,
                                  )
                                  .join("; ")}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="admin-form-actions">
        <Link
          to={`/admin/tournaments/${tournamentId}/edit`}
          className="admin-btn admin-btn-secondary"
        >
          <ArrowLeft size={18} />
          Cancel
        </Link>
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? <Loader2 className="spin" size={18} /> : <Save size={18} />}
          Save Progression Rules
        </button>
        <button
          type="button"
          className="admin-btn admin-btn-secondary"
          onClick={loadData}
          disabled={loading || saving}
        >
          <RefreshCw size={18} />
          Reload
        </button>
      </div>
    </div>
  );
}
