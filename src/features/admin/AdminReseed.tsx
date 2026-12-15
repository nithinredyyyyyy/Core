import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Save,
  RefreshCw,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Shuffle,
  Lock,
} from "lucide-react";

interface Team { id: string; name: string; logo_url?: string; accent?: string; seed_number?: number }
interface Stage { id: string; stage_name: string; display_order?: number }
interface Group { id: string; group_name: string; stage_id?: string; display_order?: number }
interface TeamStageStat {
  team_id: string;
  team_name: string;
  group_id: string | null;
  matches_played: number;
  placement_points_total: number;
  eliminations_total: number;
  best_placement: number;
  wwcd_count: number;
  total_points: number;
}

const RESEED_METHODS = [
  { value: "by_rank", label: "By Rank", description: "Re-seed based on stage performance (points, eliminations, placement)" },
  { value: "by_seed", label: "By Current Seed", description: "Preserve existing seed order" },
  { value: "randomized", label: "Randomized", description: "Deterministic shuffle with configurable seed" },
  { value: "keep", label: "Keep Current", description: "Do not change seed assignments" },
];

export function AdminReseed() {
  const { id } = useParams<{ id: string }>();
  const [tournamentId] = useState(id ?? "");

  const [teams, setTeams] = useState<Team[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [seeds, setSeeds] = useState<{ team_id: string; stage_id: string | null; group_id: string | null; seed_number: number }[]>([]);
  const [matchResults, setMatchResults] = useState<any[]>([]);
  const [selectedStage, setSelectedStage] = useState<string>("");
  const [selectedMethod, setSelectedMethod] = useState<RESEED_METHODS[0]["value"]>("by_rank");
  const [randomSeed, setRandomSeed] = useState("default");
  const [preview, setPreview] = useState<{ assignments: { team_id: string; seed_number: number }[] } | null>(null);
  const [stats, setStats] = useState<TeamStageStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [teamsRes, stagesRes, groupsRes, seedsRes, resultsRes] = await Promise.all([
        fetch(`/api/teams?limit=200`),
        fetch(`/api/admin/tournaments/${tournamentId}/stages`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${tournamentId}/groups`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${tournamentId}/seeds`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${tournamentId}/match-results?status=published`, { credentials: "include" }),
      ]);

      if (!teamsRes.ok || !stagesRes.ok || !groupsRes.ok || !seedsRes.ok) {
        throw new Error("Failed to load reseeding data");
      }

      const teamsData = await teamsRes.json();
      const stagesData = await stagesRes.json();
      const groupsData = await groupsRes.json();
      const seedsData = await seedsRes.json();
      const resultsData = await resultsRes.json().catch(() => ({ results: [] }));

      setTeams((teamsData.teams ?? []).map((t: any) => ({ id: t.id, name: t.name, logo_url: t.logo_url, accent: t.accent, seed_number: t.seed_number })));
      setStages((stagesData.stages ?? []).sort((a: Stage, b: Stage) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setGroups((groupsData.groups ?? []).sort((a: Group, b: Group) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setSeeds(seedsData.seeds ? (seedsData.seeds as any[]).map((s: any) => ({
        team_id: s.team_id,
        stage_id: s.stage_id ?? null,
        group_id: s.group_id ?? null,
        seed_number: s.seed_number,
      })) : []);
      setMatchResults(resultsData.results ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reseeding data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [tournamentId]);

  const stageSeeds = seeds.filter(s => s.stage_id === selectedStage);
  const stageTeams = teams.filter(t => stageSeeds.some(s => s.team_id === t.id));

  const computeStats = async (stageId: string): Promise<TeamStageStat[]> => {
    const stageResults = matchResults.filter(r => r.stage_id === stageId && r.status === "published");
    const byTeam = new Map<string, TeamStageStat>();
    const nameById = new Map(teams.map(t => [t.id, t.name]));

    for (const result of stageResults) {
      const existing = byTeam.get(result.team_id) || {
        team_id: result.team_id,
        team_name: nameById.get(result.team_id) ?? result.team_id,
        group_id: result.group_id ?? null,
        matches_played: 0,
        placement_points_total: 0,
        eliminations_total: 0,
        best_placement: Infinity,
        wwcd_count: 0,
        total_points: 0,
      };

      existing.matches_played += 1;
      existing.placement_points_total += result.placement_points || 0;
      existing.eliminations_total += result.eliminations || 0;
      existing.total_points += result.total_points || 0;
      if (result.placement < existing.best_placement) {
        existing.best_placement = result.placement;
      }
      if (result.wwcd) existing.wwcd_count += 1;
      byTeam.set(result.team_id, existing);
    }

    return Array.from(byTeam.values()).map(s => ({
      ...s,
      best_placement: s.best_placement === Infinity ? 0 : s.best_placement,
    }));
  };

  const generatePreview = async () => {
    if (!selectedStage || stageTeams.length === 0) return;
    setError("");
    try {
      const currentStats = await computeStats(selectedStage);
      setStats(currentStats);

      const response = await fetch(`/api/admin/tournaments/${tournamentId}/reseed`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          stage_id: selectedStage,
          method: selectedMethod,
          seed: randomSeed,
        }),
      });
      if (!response.ok) throw new Error("Preview failed");
      const data = await response.json();
      setPreview(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Preview failed");
    }
  };

  const handleSave = async () => {
    if (!preview) return;
    setError("");
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/tournaments/${tournamentId}/reseed`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          stage_id: selectedStage,
          method: selectedMethod,
          seed: randomSeed,
          assignments: preview.assignments,
        }),
      });
      if (!response.ok) throw new Error("Save failed");
      setSuccess("Reseeding saved");
      setTimeout(() => { loadData(); setSuccess(""); }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-form-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading reseeding data...</p>
      </div>
    );
  }

  const methodInfo = RESEED_METHODS.find(m => m.value === selectedMethod)!;

  return (
    <div className="admin-reseed-page">
      <div className="admin-page-header">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-back-link">
          <ArrowLeft size={20} />
          Back to Tournament
        </Link>
        <h1 className="admin-page-title">
          <Zap size={22} aria-hidden="true" />
          Reseeding
        </h1>
        <p className="admin-page-subtitle">
          Re-seed teams for the next stage based on performance or other methods.
        </p>
      </div>

      {error && (
        <div className="admin-alert admin-alert-error">
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="admin-alert admin-alert-success">
          <Save size={20} />
          <span>{success}</span>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Reseed Configuration</h2>
        </div>
        <div className="admin-card-body">
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label className="admin-label">Stage *</label>
              <select className="admin-select" value={selectedStage} onChange={(e) => { setSelectedStage(e.target.value); setPreview(null); setStats([]); }}>
                <option value="">Select stage</option>
                {stages.map(s => <option key={s.id} value={s.id}>{s.stage_name}</option>)}
              </select>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Method *</label>
              <select className="admin-select" value={selectedMethod} onChange={(e) => { setSelectedMethod(e.target.value as RESEED_METHODS[0]["value"]); setPreview(null); }}>
                {RESEED_METHODS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
            {selectedMethod === "randomized" && (
              <div className="admin-form-group">
                <label className="admin-label">Random Seed</label>
                <input type="text" className="admin-select" value={randomSeed} onChange={(e) => { setRandomSeed(e.target.value); setPreview(null); }} placeholder="default" />
              </div>
            )}
          </div>
          <p className="admin-form-hint">{methodInfo.description}</p>
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label className="admin-label">Seeded Teams</label>
              <span className="admin-form-value">{stageTeams.length}</span>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Published Matches</label>
              <span className="admin-form-value">
                {matchResults.filter(r => r.stage_id === selectedStage && r.status === "published").length}
              </span>
            </div>
          </div>
          <div className="admin-actions">
            <button type="button" className="admin-btn admin-btn-secondary" onClick={generatePreview} disabled={!selectedStage || stageTeams.length === 0}>
              <Shuffle size={18} /> Generate Preview
            </button>
          </div>
        </div>
      </div>

      {stats.length > 0 && (
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Stage Performance (Published Matches)</h2>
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
                  {stats.sort((a, b) => b.total_points - a.total_points).map((s, index) => (
                    <tr key={s.team_id}>
                      <td>{index + 1}</td>
                      <td>{s.team_name}</td>
                      <td>{s.matches_played}</td>
                      <td>{s.placement_points_total}</td>
                      <td>{s.eliminations_total}</td>
                      <td>{s.wwcd_count}</td>
                      <td>{s.best_placement || "—"}</td>
                      <td><b>{s.total_points}</b></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {preview && (
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Preview: {methodInfo.label} Reseeding</h2>
          </div>
          <div className="admin-card-body">
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>New Seed #</th>
                    <th>Team</th>
                    <th>Previous Seed</th>
                    <th>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.assignments.map((a, index) => {
                    const team = teams.find(t => t.id === a.team_id);
                    const oldSeed = stageSeeds.find(s => s.team_id === a.team_id)?.seed_number;
                    const change = oldSeed ? a.seed_number - oldSeed : 0;
                    return (
                      <tr key={a.team_id}>
                        <td><b>{a.seed_number}</b></td>
                        <td>{team ? team.name : a.team_id}</td>
                        <td>{oldSeed ?? "—"}</td>
                        <td>
                          {change > 0 ? (
                            <span className="admin-text-red"><ArrowDownRight size={14} /> {change}</span>
                          ) : change < 0 ? (
                            <span className="admin-text-green"><ArrowUpRight size={14} /> {Math.abs(change)}</span>
                          ) : (
                            <span className="admin-text-muted"><Lock size={14} /> —</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="admin-form-actions">
              <button type="button" className="admin-btn admin-btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="spin" size={18} /> : <Save size={18} />} Save Reseeding
              </button>
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setPreview(null)} disabled={saving}>
                <RefreshCw size={18} /> Clear Preview
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Current Seeds for {stages.find(s => s.id === selectedStage)?.stage_name || "Selected Stage"}</h2>
        </div>
        <div className="admin-card-body">
          {selectedStage && stageSeeds.length > 0 ? (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Seed #</th>
                    <th>Team</th>
                  </tr>
                </thead>
                <tbody>
                  {stageSeeds.sort((a, b) => a.seed_number - b.seed_number).map((s, index) => {
                    const team = teams.find(t => t.id === s.team_id);
                    return (
                      <tr key={index}>
                        <td>{s.seed_number}</td>
                        <td>{team ? team.name : s.team_id}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="admin-empty">
              <p>{selectedStage ? "No seeds assigned for this stage." : "Select a stage to view seeds."}</p>
            </div>
          )}
        </div>
      </div>

      <div className="admin-form-actions">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-btn admin-btn-secondary">
          <ArrowLeft size={18} />
          Back to Tournament
        </Link>
        <button type="button" className="admin-btn admin-btn-secondary" onClick={loadData} disabled={loading || saving}>
          <RefreshCw size={18} />
          Reload
        </button>
      </div>
    </div>
  );
}