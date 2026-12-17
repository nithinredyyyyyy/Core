import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Plus,
  Trash2,
  Save,
  Target,
  RefreshCw,
} from "lucide-react";

interface Team { id: string; name: string; logo_url?: string; accent?: string }
interface Stage { id: string; stage_name: string; display_order?: number }
interface Group { id: string; group_name: string; stage_id?: string; display_order?: number }

export function AdminSeeds() {
  const { id } = useParams<{ id: string }>();
  const [tournamentId] = useState(id ?? "");

  const [teams, setTeams] = useState<Team[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [assignments, setAssignments] = useState<{
    team_id: string;
    stage_id: string | null;
    group_id: string | null;
    seed_number: number;
  }[]>([]);
  const [newAssignment, setNewAssignment] = useState({
    team_id: "",
    stage_id: "" as string | null,
    group_id: "" as string | null,
    seed_number: 1,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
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
        throw new Error("Failed to load seeding data");
      }

      const teamsData = await teamsRes.json();
      const stagesData = await stagesRes.json();
      const groupsData = await groupsRes.json();
      const seedsData = await seedsRes.json();

      setTeams((teamsData.teams ?? []).map((t: any) => ({ id: t.id, name: t.name, logo_url: t.logo_url, accent: t.accent })));
      setStages((stagesData.stages ?? []).sort((a: Stage, b: Stage) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setGroups((groupsData.groups ?? []).sort((a: Group, b: Group) => (a.display_order ?? 0) - (b.display_order ?? 0)));
      setAssignments(seedsData.seeds ? (seedsData.seeds as any[]).map((s: any) => ({
        team_id: s.team_id,
        stage_id: s.stage_id ?? null,
        group_id: s.group_id ?? null,
        seed_number: s.seed_number,
      })) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load seeding data");
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time data load on mount/ID change
    loadData();
  }, [tournamentId, loadData]);

  const updateAssignmentField = (index: number, field: string, value: any) => {
    setAssignments(prev => prev.map((a, i) => i === index ? { ...a, [field]: value } : a));
  };

  const removeAssignment = (index: number) => {
    setAssignments(prev => prev.filter((_, i) => i !== index));
  };

  const updateNewAssignment = (field: string, value: any) => {
    setNewAssignment(prev => ({ ...prev, [field]: value }));
  };

  const addAssignment = () => {
    if (!newAssignment.team_id) {
      setError("Select a team");
      return;
    }
    if (newAssignment.seed_number < 1) {
      setError("Seed number must be positive");
      return;
    }
    const duplicate = assignments.some(a =>
      a.team_id === newAssignment.team_id &&
      a.stage_id === newAssignment.stage_id
    );
    if (duplicate) {
      setError("Team already has a seed in this stage");
      return;
    }
    const slotDuplicate = assignments.some(a =>
      a.stage_id === newAssignment.stage_id &&
      a.group_id === newAssignment.group_id &&
      a.seed_number === newAssignment.seed_number
    );
    if (slotDuplicate) {
      setError("Seed number already taken in this stage and group");
      return;
    }
    setAssignments(prev => [...prev, { ...newAssignment }]);
    setError("");
  };

  const handleSave = async () => {
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/tournaments/${tournamentId}/seeds`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ seeds: assignments }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save seeds");
      }
      setSuccess("Seeds saved successfully");
      setTimeout(() => { loadData(); setSuccess(""); }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save seeds");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-form-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading seeding data...</p>
      </div>
    );
  }

  return (
    <div className="admin-seeds-page">
      <div className="admin-page-header">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-back-link">
          <ArrowLeft size={20} />
          Back to Tournament
        </Link>
        <h1 className="admin-page-title">
          <Target size={22} aria-hidden="true" />
          Seeding
        </h1>
        <p className="admin-page-subtitle">
          Assign seed numbers to teams for each stage and group.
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

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Add Seed Assignment</h2>
        </div>
        <div className="admin-card-body">
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label className="admin-label">Stage</label>
              <select
                className="admin-select"
                value={newAssignment.stage_id ?? ""}
                onChange={(e) => {
                  updateNewAssignment("stage_id", e.target.value || null);
                  updateNewAssignment("group_id", null);
                }}
              >
                <option value="">Select stage</option>
                {stages.map(s => (
                  <option key={s.id} value={s.id}>{s.stage_name}</option>
                ))}
              </select>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Group</label>
              <select
                className="admin-select"
                value={newAssignment.group_id ?? ""}
                onChange={(e) => updateNewAssignment("group_id", e.target.value || null)}
              >
                <option value="">No group (stage-wide)</option>
                {groups.map(g => (
                  <option key={g.id} value={g.id}>{g.group_name}</option>
                ))}
              </select>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Team</label>
              <select
                className="admin-select"
                value={newAssignment.team_id}
                onChange={(e) => updateNewAssignment("team_id", e.target.value)}
              >
                <option value="">Select team</option>
                {teams.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="admin-form-group">
              <label className="admin-label">Seed Number</label>
              <input
                type="number"
                min="1"
                className="admin-select"
                value={newAssignment.seed_number}
                onChange={(e) => updateNewAssignment("seed_number", parseInt(e.target.value) || 1)}
              />
            </div>
          </div>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={addAssignment}
            disabled={!newAssignment.team_id || saving}
          >
            <Plus size={18} />
            Add Assignment
          </button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Current Seed Assignments</h2>
        </div>
        <div className="admin-card-body">
          {assignments.length === 0 ? (
            <div className="admin-empty">
              <p>No seed assignments yet. Add teams above.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Team</th>
                    <th style={{ width: "160px" }}>Stage</th>
                    <th style={{ width: "160px" }}>Group</th>
                    <th style={{ width: "120px" }}>Seed #</th>
                    <th style={{ width: "60px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((a, index) => {
                    const team = teams.find(t => t.id === a.team_id);
                    const stage = stages.find(s => s.id === a.stage_id);
                    const group = groups.find(g => g.id === a.group_id);
                    return (
                      <tr key={index}>
                        <td>{team ? team.name : a.team_id}</td>
                        <td>{stage ? stage.stage_name : "—"}</td>
                        <td>{group ? group.group_name : "—"}</td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            className="admin-select"
                            value={a.seed_number}
                            onChange={(e) => updateAssignmentField(index, "seed_number", parseInt(e.target.value) || 1)}
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="admin-action-btn delete"
                            onClick={() => removeAssignment(index)}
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

      <div className="admin-form-actions">
        <Link to={`/admin/tournaments/${tournamentId}/edit`} className="admin-btn admin-btn-secondary">
          <ArrowLeft size={18} />
          Cancel
        </Link>
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          onClick={handleSave}
          disabled={saving || assignments.length === 0}
        >
          {saving ? <Loader2 className="spin" size={18} /> : <Save size={18} />}
          Save Seed Assignments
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
