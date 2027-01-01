import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Loader2, RefreshCw, Eye, Star } from "lucide-react";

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
interface Team {
  id: string;
  name: string;
  logo_url?: string;
  accent?: string;
}
import type {
  AdvanceResult,
  MatchResult,
  ProgressionRule,
  TeamStageStat,
} from "../../lib/seeding/types";
import {
  computeTeamStats,
  previewQualification,
  rankTeams,
  hasUnresolvedCutoff,
} from "../../lib/seeding/advancement";

export function AdminPreview() {
  const { id } = useParams<{ id: string }>();
  const tournamentId = id ?? "";

  const [stages, setStages] = useState<Stage[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [rules, setRules] = useState<ProgressionRule[]>([]);
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [selectedStage, setSelectedStage] = useState<string>("");
  const [previewResults, setPreviewResults] = useState<AdvanceResult[] | null>(
    null,
  );
  const [stageStats, setStageStats] = useState<Record<string, TeamStageStat[]>>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [previewing, setPreviewing] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [stagesRes, groupsRes, teamsRes, rulesRes, resultsRes] =
        await Promise.all([
          fetch(`/api/admin/tournaments/${tournamentId}/stages`, {
            credentials: "include",
          }),
          fetch(`/api/admin/tournaments/${tournamentId}/groups`, {
            credentials: "include",
          }),
          fetch(`/api/teams?limit=200`),
          fetch(`/api/admin/tournaments/${tournamentId}/progression`, {
            credentials: "include",
          }),
          fetch(
            `/api/admin/tournaments/${tournamentId}/match-results?status=published`,
            { credentials: "include" },
          ),
        ]);

      if (
        !stagesRes.ok ||
        !groupsRes.ok ||
        !teamsRes.ok ||
        !rulesRes.ok ||
        !resultsRes.ok
      ) {
        throw new Error("Failed to load preview data");
      }

      const stagesData = await stagesRes.json();
      const groupsData = await groupsRes.json();
      const teamsData = await teamsRes.json();
      const rulesData = await rulesRes.json();
      const resultsData = await resultsRes.json();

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
      const names = new Map<string, Team>();
      for (const team of teamsData.teams ?? []) names.set(team.id, team);
      for (const row of resultsData.match_results ?? []) {
        if (row.team_name)
          names.set(row.team_id, { id: row.team_id, name: row.team_name });
      }
      setTeams([...names.values()]);
      setRules(rulesData.progression_rules ?? rulesData.rules ?? []);
      setMatchResults(resultsData.match_results ?? resultsData.results ?? []);
      setPreviewResults(null);
      setStageStats({});
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load preview data",
      );
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount/ID change
    loadData();
  }, [tournamentId, loadData]);

  const runPreview = async () => {
    if (!selectedStage) return;
    setError("");
    setPreviewing(true);
    try {
      const stats = computeTeamStats({
        results: matchResults,
        teams,
        stageId: selectedStage,
      });
      setStageStats((prev) => ({ ...prev, [selectedStage]: stats }));

      const stageRules = rules.filter((r) => r.from_stage_id === selectedStage);
      if (stageRules.length === 0) {
        setPreviewResults([]);
        return;
      }

      if (stageRules.some((rule) => rule.condition_type === "rank_range")) {
        // A local partial result list cannot certify full field, published match
        // counts, cutoff ties, or next-stage seed conflicts.
        const response = await fetch(
          `/api/admin/tournaments/${tournamentId}/advance`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ stage_id: selectedStage, preview: true }),
          },
        );
        const data = await response.json();
        if (!response.ok) {
          setPreviewResults(null);
          setStageStats((prev) => ({ ...prev, [selectedStage]: [] }));
          throw Error(data.error || "Verified preview unavailable");
        }
        setStageStats((prev) => ({
          ...prev,
          [selectedStage]: data.stats ?? [],
        }));
        setPreviewResults(data.advanced ?? []);
        return;
      }
      const runs = previewQualification({ stats, rules: stageRules });
      if (
        runs.some((run, i) => hasUnresolvedCutoff(run, stats, stageRules[i]))
      ) {
        setPreviewResults(null);
        setError(
          "Qualification cutoff is tied. Review tie-breakers before recording advancement.",
        );
        return;
      }
      setPreviewResults(runs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Preview failed");
    } finally {
      setPreviewing(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-form-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading preview data...</p>
      </div>
    );
  }

  const stageRules = rules.filter((r) => r.from_stage_id === selectedStage);
  const currentStats = stageStats[selectedStage] ?? [];

  return (
    <div className="admin-preview-page">
      <div className="admin-page-header">
        <Link
          to={`/admin/tournaments/${tournamentId}/edit`}
          className="admin-back-link"
        >
          <ArrowLeft size={20} />
          Back to Tournament
        </Link>
        <h1 className="admin-page-title">
          <Eye size={22} aria-hidden="true" />
          Qualification Preview
        </h1>
        <p className="admin-page-subtitle">
          Preview how teams would advance based on current published match
          results. This is read-only and does not record any advancements.
        </p>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error">
          <span>{error}</span>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Select Stage to Preview</h2>
        </div>
        <div className="admin-card-body">
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label htmlFor="preview-stage" className="admin-label">
                Stage *
              </label>
              <select
                id="preview-stage"
                className="admin-select"
                value={selectedStage}
                onChange={(e) => {
                  setSelectedStage(e.target.value);
                  setPreviewResults(null);
                }}
              >
                <option value="">Select stage</option>
                {stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.stage_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label className="admin-label">Progression Rules</label>
              <span className="admin-form-value">{stageRules.length}</span>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Published Matches</label>
              <span className="admin-form-value">
                {
                  new Set(
                    matchResults
                      .filter(
                        (r) =>
                          r.stage_id === selectedStage &&
                          r.status === "published",
                      )
                      .map((r) => r.match_id),
                  ).size
                }
              </span>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Teams with Stats</label>
              <span className="admin-form-value">{currentStats.length}</span>
            </div>
          </div>
          <div className="admin-actions">
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={runPreview}
              disabled={!selectedStage || previewing}
            >
              {previewing ? (
                <Loader2 className="spin" size={18} />
              ) : (
                <Eye size={18} />
              )}{" "}
              Run Preview
            </button>
          </div>
        </div>
      </div>

      {currentStats.length > 0 && (
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">
              Current Standings:{" "}
              {stages.find((s) => s.id === selectedStage)?.stage_name}
            </h2>
          </div>
          <div className="admin-card-body">
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Team</th>
                    <th>MP</th>
                    <th>Place Pts</th>
                    <th>Elims</th>
                    <th>WWCD</th>
                    <th>Best Pl.</th>
                    <th>Total Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {rankTeams(currentStats).map((s, index) => (
                    <tr key={s.team_id}>
                      <td>{index + 1}</td>
                      <td>{s.team_name}</td>
                      <td>{s.matches_played}</td>
                      <td>{s.placement_points_total}</td>
                      <td>{s.eliminations_total}</td>
                      <td>{s.wwcd_count}</td>
                      <td>{s.best_placement || "—"}</td>
                      <td>
                        <b>{s.total_points}</b>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {previewResults && previewResults.length > 0 && (
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Preview Results</h2>
          </div>
          <div className="admin-card-body">
            {previewResults.map((result) => {
              const rule = rules.find((r) => r.id === result.rule_id);
              const fromStage = stages.find((s) => s.id === result.from_stage);
              const toStage = stages.find((s) => s.id === result.to_stage);
              const group = result.group
                ? groups.find((g) => g.id === result.group)
                : null;
              return (
                <div key={result.rule_id} className="admin-preview-rule-result">
                  <h3
                    style={{
                      margin: "0 0 16px",
                      fontSize: "14px",
                      fontWeight: 600,
                    }}
                  >
                    {fromStage?.stage_name} → {toStage?.stage_name}
                    {group && (
                      <span className="admin-text-muted">
                        {" "}
                        · Group: {group.group_name}
                      </span>
                    )}
                    <span
                      className="admin-badge admin-badge-draft"
                      style={{ marginLeft: "8px", fontSize: "10px" }}
                    >
                      {result.condition_type.replace(/_/g, " ")}
                    </span>
                    {result.condition_type ===
                      "top_n_by_group_plus_wildcards" &&
                      rule?.wildcard_count && (
                        <span
                          className="admin-badge admin-badge-upcoming"
                          style={{ marginLeft: "8px", fontSize: "10px" }}
                        >
                          +{rule.wildcard_count} Wildcards
                        </span>
                      )}
                  </h3>
                  <div className="admin-table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Rank</th>
                          <th>Team</th>
                          <th>Status</th>
                          <th>Points</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.pool.map((p) => (
                          <tr
                            key={p.team_id}
                            style={{
                              background: p.advanced
                                ? "var(--green-light)"
                                : "",
                            }}
                          >
                            <td>{p.rank}</td>
                            <td>
                              {p.team_name}{" "}
                              {p.advanced && (
                                <Star size={14} className="admin-text-amber" />
                              )}
                            </td>
                            <td>
                              {p.advanced ? (
                                <span className="admin-badge admin-badge-live">
                                  QUALIFIED
                                </span>
                              ) : (
                                <span className="admin-text-muted">
                                  Eliminated
                                </span>
                              )}
                            </td>
                            <td>{p.points}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
            <div className="admin-form-actions">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={runPreview}
              >
                <RefreshCw size={18} /> Refresh Preview
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Condition Type Reference</h2>
        </div>
        <div className="admin-card-body">
          <div className="admin-preview-reference">
            <div className="admin-preview-ref-item">
              <h4>
                <code>top_n</code>
              </h4>
              <p>
                Advances the top N teams from the overall stage standings
                (cross-group).
              </p>
            </div>
            <div className="admin-preview-ref-item">
              <h4>
                <code>top_n_by_group</code>
              </h4>
              <p>
                Advances the top N teams from a specific group only. Requires{" "}
                <code>group_id</code>.
              </p>
            </div>
            <div className="admin-preview-ref-item">
              <h4>
                <code>top_n_by_group_plus_wildcards</code>
              </h4>
              <p>
                Advances top N per group, then M wildcards from the remaining
                pool across all groups.
              </p>
            </div>
            <div className="admin-preview-ref-item">
              <h4>
                <code>cross_group_wildcards</code>
              </h4>
              <p>
                Advances top N from the overall stage standings (alias for top_n
                with wildcard semantics).
              </p>
            </div>
            <div className="admin-preview-ref-item">
              <h4>
                <code>manual</code>
              </h4>
              <p>
                No automatic advancement; teams must be added explicitly by
                admin.
              </p>
            </div>
            <div className="admin-preview-ref-item">
              <h4>Tie-Breakers</h4>
              <p>
                Total points first. Default tie-breakers: Placement Points →
                Eliminations → Best Placement → Matches Played. Customizable per
                rule.
              </p>
            </div>
            <div className="admin-preview-ref-item">
              <h4>Multi-Rule Processing</h4>
              <p>
                Rules from the same <code>from_stage</code> are processed in
                order. Teams advanced by earlier rules are excluded from later
                rules' pools.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-form-actions">
        <Link
          to={`/admin/tournaments/${tournamentId}/edit`}
          className="admin-btn admin-btn-secondary"
        >
          <ArrowLeft size={18} />
          Back to Tournament
        </Link>
        <button
          type="button"
          className="admin-btn admin-btn-secondary"
          onClick={loadData}
          disabled={loading || previewing}
        >
          <RefreshCw size={18} />
          Reload
        </button>
      </div>
    </div>
  );
}
