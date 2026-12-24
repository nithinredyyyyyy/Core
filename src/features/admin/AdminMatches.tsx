import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle, Loader2, Plus, Save, Trash2 } from "lucide-react";

type Match = { id: string; match_number: number; date: string; map: string; status: string; stage_id?: string | null; group_id?: string | null; stage_name?: string; group_name?: string };
type Team = { id: string; name: string; logo_url?: string | null };
type Seed = { team_id: string; stage_id?: string | null; group_id?: string | null; seed_number: number };
type ScoreRow = { team_id: string; placement: string; eliminations: string; bonus_points: string };

const emptyRow = (): ScoreRow => ({ team_id: "", placement: "", eliminations: "0", bonus_points: "0" });
const MAPS = ["Erangel", "Miramar", "Sanhok", "Vikendi", "Livik", "Rondo", "Other"];

export function AdminMatches() {
  const { id = "" } = useParams<{ id: string }>();
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [seeds, setSeeds] = useState<Seed[]>([]);
  const [scoring, setScoring] = useState<{ elimination_points_per_finish: number; placement_points_by_rank: Record<string, number> }>({ elimination_points_per_finish: 1, placement_points_by_rank: {} });
  const [selectedMatch, setSelectedMatch] = useState("");
  const [rows, setRows] = useState<ScoreRow[]>([]);
  const [matchForm, setMatchForm] = useState({ match_number: "", date: new Date().toISOString().slice(0, 10), map: "Erangel" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [matchRes, teamRes, seedRes, tournamentRes] = await Promise.all([
        fetch(`/api/admin/tournaments/${id}/matches`, { credentials: "include" }),
        fetch("/api/teams?limit=200"),
        fetch(`/api/admin/tournaments/${id}/seeds`, { credentials: "include" }),
        fetch(`/api/admin/tournaments/${id}`, { credentials: "include" }),
      ]);
      if (!matchRes.ok || !teamRes.ok || !seedRes.ok || !tournamentRes.ok) throw new Error("Could not load tournament match data. Check your admin session and try again.");
      const [matchData, teamData, seedData, tournamentData] = await Promise.all([matchRes.json(), teamRes.json(), seedRes.json(), tournamentRes.json()]);
      setMatches(matchData.matches ?? []);
      setTeams(teamData.teams ?? []);
      setSeeds(seedData.seeds ?? []);
      const rules = tournamentData.tournament?.scoring_rules ?? {};
      setScoring({ elimination_points_per_finish: Number(rules.elimination_points_per_finish ?? 1), placement_points_by_rank: rules.placement_points_by_rank ?? {} });
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load match data"); }
    finally { setLoading(false); }
  }, [id]);

  // Intentionally fetches tournament data on mount/id change.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  const match = matches.find((item) => item.id === selectedMatch);
  const eligibleTeams = useMemo(() => {
    if (!match) return teams;
    const scoped = seeds.filter((seed) => (!match.stage_id || seed.stage_id === match.stage_id || !seed.stage_id) && (!match.group_id || seed.group_id === match.group_id || !seed.group_id));
    const ids = new Set(scoped.map((seed) => seed.team_id));
    return ids.size ? teams.filter((team) => ids.has(team.id)) : teams;
  }, [match, seeds, teams]);
  const byId = useMemo(() => new Map(teams.map((team) => [team.id, team])), [teams]);

  const loadResults = useCallback(async (matchId: string) => {
    setSelectedMatch(matchId); setError(""); setSuccess("");
    const chosen = matches.find((item) => item.id === matchId);
    const scoped = seeds.filter((seed) => chosen && (!chosen.stage_id || seed.stage_id === chosen.stage_id || !seed.stage_id) && (!chosen.group_id || seed.group_id === chosen.group_id || !seed.group_id));
    try {
      const res = await fetch(`/api/admin/tournaments/${id}/match-results?match_id=${encodeURIComponent(matchId)}`, { credentials: "include" });
      if (!res.ok) throw new Error("Could not load this match’s results");
      const data = await res.json();
      const existing = data.match_results ?? [];
      if (existing.length) setRows(existing.map((result: any) => ({ team_id: result.team_id, placement: String(result.placement), eliminations: String(result.eliminations ?? 0), bonus_points: String(result.bonus_points ?? 0) })));
      else if (scoped.length) setRows(scoped.sort((a, b) => a.seed_number - b.seed_number).map((seed) => ({ team_id: seed.team_id, placement: String(seed.seed_number), eliminations: "0", bonus_points: "0" })));
      else setRows(Array.from({ length: 16 }, (_, index) => ({ ...emptyRow(), placement: String(index + 1) })));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load match results"); setRows([]); }
  }, [id, matches, seeds]);

  const computed = rows.map((row, sourceIndex) => {
    const placement = Number(row.placement) || 0;
    const eliminations = Number(row.eliminations) || 0;
    const bonus = Number(row.bonus_points) || 0;
    const placePts = Number(scoring.placement_points_by_rank[String(placement)] ?? 0);
    const elimPts = eliminations * scoring.elimination_points_per_finish;
    return { ...row, sourceIndex, placement, eliminations, bonus, placePts, elimPts, total: placePts + elimPts + bonus };
  }).sort((a, b) => (a.placement || 999) - (b.placement || 999));
  const usedPlacements = rows.map((row) => Number(row.placement)).filter(Boolean);
  const duplicatePlacements = usedPlacements.length !== new Set(usedPlacements).size;

  const createMatch = async (event: React.FormEvent) => {
    event.preventDefault(); setError(""); setSuccess(""); setSaving(true);
    try {
      const response = await fetch(`/api/admin/tournaments/${id}/matches`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ match_number: Number(matchForm.match_number), date: matchForm.date, map: matchForm.map }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not create match");
      await load(); await loadResults(data.id); setSuccess(`Match ${matchForm.match_number} created`); setMatchForm((current) => ({ ...current, match_number: String(Number(current.match_number) + 1) }));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create match"); }
    finally { setSaving(false); }
  };

  const publish = async () => {
    setError(""); setSuccess("");
    if (!selectedMatch) return setError("Select a match first.");
    if (rows.some((row) => !row.team_id || !Number(row.placement) || Number(row.eliminations) < 0 || Number(row.bonus_points) < 0)) return setError("Choose a team and valid placement and point values for every row.");
    if (new Set(rows.map((row) => row.team_id)).size !== rows.length) return setError("A team can only appear once in a match.");
    if (duplicatePlacements) return setError("Each team must have a unique placement.");
    setSaving(true);
    try {
      const payload = computed.map((row) => ({ team_id: row.team_id, placement: row.placement, wwcd: row.placement === 1 ? 1 : 0, eliminations: row.eliminations, placement_points: row.placePts, elimination_points: row.elimPts, bonus_points: row.bonus, total_points: row.total }));
      const response = await fetch(`/api/admin/tournaments/${id}/match-results`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ match_id: selectedMatch, results: payload }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not publish match results");
      await load(); await loadResults(selectedMatch); setSuccess(`Saved ${data.results_saved} team results. Tournament standings have been recalculated.`);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not publish match results"); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-form-loading"><Loader2 className="spin" size={32} /><p>Loading match calculator...</p></div>;
  return <div className="admin-match-page">
    <header className="admin-page-header"><Link to={`/admin/tournaments/${id}/edit`} className="admin-back-link"><ArrowLeft size={18} /> Back to Tournament</Link><h1>Match Results Calculator</h1><p>Enter each team’s finish and eliminations. Points are calculated from this tournament’s scoring rules.</p></header>
    {error && <div className="admin-match-alert error" role="alert">{error}</div>}{success && <div className="admin-match-alert success" role="status"><CheckCircle size={18} /> {success}</div>}
    <section className="admin-card"><div className="admin-card-header"><h2 className="admin-card-title">Create a match</h2></div><div className="admin-card-body"><form className="admin-match-create" onSubmit={createMatch}><label>Match number<input required min="1" type="number" value={matchForm.match_number} onChange={(e) => setMatchForm({ ...matchForm, match_number: e.target.value })} /></label><label>Date<input required type="date" value={matchForm.date} onChange={(e) => setMatchForm({ ...matchForm, date: e.target.value })} /></label><label>Map<select value={matchForm.map} onChange={(e) => setMatchForm({ ...matchForm, map: e.target.value })}>{MAPS.map((mapName) => <option key={mapName}>{mapName}</option>)}</select></label><button className="admin-match-primary" disabled={saving}><Plus size={16} /> Create match</button></form></div></section>
    <section className="admin-card"><div className="admin-card-header"><h2 className="admin-card-title">Match entry</h2><span>{Object.keys(scoring.placement_points_by_rank).length ? `Elimination: ${scoring.elimination_points_per_finish} point${scoring.elimination_points_per_finish === 1 ? "" : "s"} each` : "Placement rules not configured"}</span></div><div className="admin-card-body"><label className="admin-match-select">Select match<select value={selectedMatch} onChange={(e) => void loadResults(e.target.value)}><option value="">Choose a match</option>{matches.map((item) => <option key={item.id} value={item.id}>Match {item.match_number} · {item.map} · {item.date}{item.status === "completed" ? " · Published" : ""}</option>)}</select></label>
      {!selectedMatch ? <p className="admin-match-empty">Select an existing match or create one above to enter results.</p> : <><div className="admin-match-table-wrap"><table className="admin-match-table"><thead><tr><th>Team</th><th>Place</th><th>Eliminations</th><th>Placement pts</th><th>Elimination pts</th><th>Bonus</th><th>Total</th><th /></tr></thead><tbody>{computed.map((row, index) => <tr key={`${row.sourceIndex}-${row.team_id}`}><td><select aria-label={`Team for row ${index + 1}`} value={row.team_id} onChange={(e) => setRows((current) => current.map((item, i) => i === row.sourceIndex ? { ...item, team_id: e.target.value } : item))}><option value="">Choose team</option>{eligibleTeams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</select></td><td><input aria-label="Placement" type="number" min="1" max="128" value={row.placement} onChange={(e) => setRows((current) => current.map((item, i) => i === row.sourceIndex ? { ...item, placement: e.target.value } : item))} /></td><td><input aria-label="Eliminations" type="number" min="0" value={row.eliminations} onChange={(e) => setRows((current) => current.map((item, i) => i === row.sourceIndex ? { ...item, eliminations: e.target.value } : item))} /></td><td>{row.placePts}</td><td>{row.elimPts}</td><td><input aria-label="Bonus points" type="number" min="0" value={row.bonus_points} onChange={(e) => setRows((current) => current.map((item, i) => i === row.sourceIndex ? { ...item, bonus_points: e.target.value } : item))} /></td><td><strong>{row.total}</strong></td><td><button className="admin-match-icon" type="button" aria-label={`Remove ${byId.get(row.team_id)?.name ?? "team"}`} onClick={() => setRows((current) => current.filter((_, i) => i !== row.sourceIndex))}><Trash2 size={16} /></button></td></tr>)}</tbody><tfoot><tr><td colSpan={8}><button className="admin-match-add" type="button" onClick={() => setRows((current) => [...current, emptyRow()])}><Plus size={15} /> Add team</button><span className="admin-match-total">Match total: {computed.reduce((sum, row) => sum + row.total, 0)} pts</span></td></tr></tfoot></table></div><div className="admin-match-actions"><span>{rows.length} team rows · WWCD is assigned to first place</span><button className="admin-match-primary" type="button" disabled={saving || !rows.length} onClick={() => void publish()}>{saving ? <Loader2 className="spin" size={16} /> : <Save size={16} />} Publish results &amp; update standings</button></div></>}
    </div></section>
  </div>;
}
