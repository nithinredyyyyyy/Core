import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Save,
  RefreshCw,
  Shuffle,
  GitBranch,
  Zap,
} from "lucide-react";

interface Team { id: string; name: string; logo_url?: string; accent?: string; seed_number?: number }
interface Stage { id: string; stage_name: string; display_order?: number }
interface Group { id: string; group_name: string; stage_id?: string; display_order?: number }
interface AllocationMethod { value: string; label: string; description: string }

const ALLOCATION_METHODS: AllocationMethod[] = [
  { value: "snake", label: "Snake", description: "Serpentine distribution (1,2,3 → 3,2,1 → 1,2,3)" },
  { value: "round_robin", label: "Round Robin", description: "Sequential distribution (1,2,3 → 1,2,3 → 1,2,3)" },
  { value: "randomized", label: "Randomized", description: "Deterministic shuffle with configurable seed" },
  { value: "fixed", label: "Fixed", description: "Preserve existing seed-to-group assignments" },
];

export function AdminAllocation() {
  const { id } = useParams<{ id: string }>();
  const [tournamentId] = useState(id ?? "");

  const [teams, setTeams] = useState<Team[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [seeds, setSeeds] = useState<{ team_id: string; stage_id: string | null; group_id: string | null; seed_number: number }[]>([]);
  const [selectedStage, setSelectedStage] = useState<string>("");
  const [selectedMethod, setSelectedMethod] = useState<AllocationMethod["value"]>("snake");
  const [randomSeed, setRandomSeed] = useState("default");
  const [preview, setPreview] = useState<{ assignments: { team_id: string; group_id: string }[]; groups: { group_id: string; team_ids: string[] }[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [teamsRes, stagesRes, groupsRes, seedsRes] = await Promise.all([
        fetch(`/api/teams?limit=200`),
        fetch(`/api/admin/tournaments/${tournamentId}/stages`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${tournamentId}/groups`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${tournamentId}/seeds`, { credentials: "include" }),
      ]);

      if (!teamsRes.ok || !stagesRes.ok || !groupsRes.ok || !seedsRes.ok) {
        throw new Error("Failed to load allocation data");
      }

      const teamsData = await teamsRes.json();
      const stagesData = await stagesRes.json();
      const groupsData = await groupsRes.json();
      const seedsData = await seedsRes.json();

      setTeams((teamsData.teams ?? []).map((t: any) => ({ id: t.id, name: t.name, logo_url: t.logo_url, accent: t.accent, seed_number: t.seed_number })));
      setStages((stagesData.stages ?? []).sort((a: Stage, b: Stage) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setGroups((groupsData.groups ?? []).sort((a: Group, b: Group) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setSeeds(seedsData.seeds ? (seedsData.seeds as any[]).map((s: any) => ({
        team_id: s.team_id,
        stage_id: s.stage_id ?? null,
        group_id: s.group_id ?? null,
        seed_number: s.seed_number,
      })) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load allocation data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [tournamentId]);

  const stageGroups = groups.filter(g => g.stage_id === selectedStage);
  const stageSeeds = seeds.filter(s => s.stage_id === selectedStage);

  const generatePreview = async () => {
    if (!selectedStage || stageGroups.length === 0) return;
    const stageTeams = teams.filter(t => {
      const teamSeed = stageSeeds.find(s => s.team_id === t.id);
      return teamSeed != null;
    });
    const method = ALLOCATION_METHODS.find(m => m.value === selectedMethod)!;
    try {
      const response = await fetch(`/api/admin/tournaments/${tournamentId}/allocate`, {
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
      const response = await fetch(`/api/admin/tournaments/${tournamentId}/allocate`, {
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
      setSuccess("Group allocation saved");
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
        <p>Loading allocation data...</p>
      </div>
    );
  }

  return (
    <div className="admin-allocation-page">
      <div className="admin-page-header">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-back-link">
          <ArrowLeft size={20} />
          Back to Tournament
        </Link>
        <h1 className="admin-page-title">
          <GitBranch size={22} aria-hidden="true" />
          Group Allocation
        </h1>
        <p className="admin-page-subtitle">
          Assign teams to groups using configurable allocation methods.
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
          <h2 className="admin-card-title">Allocation Configuration</h2>
        </div>
        <div className="admin-card-body">
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label className="admin-label">Stage *</label>
              <select className="admin-select" value={selectedStage} onChange={(e) => { setSelectedStage(e.target.value); setPreview(null); }}>
                <option value="">Select stage</option>
                {stages.map(s => <option key={s.id} value={s.id}>{s.stage_name}</option>)}
              </select>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Method *</label>
              <select className="admin-select" value={selectedMethod} onChange={(e) => { setSelectedMethod(e.target.value as AllocationMethod["value"]); setPreview(null); }}>
                {ALLOCATION_METHODS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
            {selectedMethod === "randomized" && (
              <div className="admin-form-group">
                <label className="admin-label">Random Seed</label>
                <input type="text" className="admin-select" value={randomSeed} onChange={(e) => { setRandomSeed(e.target.value); setPreview(null); }} placeholder="default" />
              </div>
            )}
          </div>
          <p className="admin-form-hint">
            {ALLOCATION_METHODS.find(m => m.value === selectedMethod)?.description}
          </p>
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label className="admin-label">Groups in Stage</label>
              <span className="admin-form-value">{stageGroups.length}</span>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Seeded Teams</label>
              <span className="admin-form-value">{stageSeeds.length}</span>
            </div>
          </div>
          <div className="admin-actions">
            <button type="button" className="admin-btn admin-btn-secondary" onClick={generatePreview} disabled={!selectedStage || stageGroups.length === 0 || stageSeeds.length === 0}>
              <Shuffle size={18} /> Generate Preview
            </button>
          </div>
        </div>
      </div>

      {preview && (
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Preview: {ALLOCATION_METHODS.find(m => m.value === selectedMethod)?.label} Allocation</h2>
          </div>
          <div className="admin-card-body">
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Group</th>
                    <th>Teams</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.groups.map((g) => {
                    const group = groups.find(gr => gr.id === g.group_id);
                    const teamNames = g.team_ids.map(tid => {
                      const team = teams.find(t => t.id === tid);
                      return team ? team.name : tid;
                    });
                    return (
                      <tr key={g.group_id}>
                        <td>{group ? group.group_name : g.group_id}</td>
                        <td>{teamNames.join(", ") || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="admin-form-actions">
              <button type="button" className="admin-btn admin-btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="spin" size={18} /> : <Save size={18} />} Save Allocation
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
                    <th>Current Group</th>
                  </tr>
                </thead>
                <tbody>
                  {stageSeeds.sort((a, b) => a.seed_number - b.seed_number).map((s, index) => {
                    const team = teams.find(t => t.id === s.team_id);
                    const group = groups.find(g => g.id === s.group_id);
                    return (
                      <tr key={index}>
                        <td>{s.seed_number}</td>
                        <td>{team ? team.name : s.team_id}</td>
                        <td>{group ? group.group_name : "—"}</td>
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