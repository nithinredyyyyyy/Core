import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { teams } from "../../data";
import { PageHeader, SectionHeading, Card } from "../../features/ui";

function TeamCompareSelector() {
  const [team1, setTeam1] = useState<string | null>(null);
  const [team2, setTeam2] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const filteredTeams = useMemo(() => {
    const term = query.trim().toLowerCase();
    return teams
      .filter((t) => !term || t.name.toLowerCase().includes(term) || t.region.toLowerCase().includes(term))
      .sort((a, b) => a.rank - b.rank);
  }, [query]);

  const handleSelect = (teamId: string, slot: 1 | 2) => {
    if (slot === 1) {
      if (teamId === team2) {
        setTeam2(team1);
      }
      setTeam1(teamId);
    } else {
      if (teamId === team1) {
        setTeam1(team2);
      }
      setTeam2(teamId);
    }
  };

  const canCompare = team1 && team2 && team1 !== team2;

  return (
    <div className="page-content compare-selector-page">
      <PageHeader
        eyebrow="TEAM COMPARISON"
        title="Head-to-Head"
        description="Select two teams to compare their tournament history, stats, and achievements side by side."
      />

      <Card className="compare-selector">
        <div className="team-slots">
          <div className={`team-slot ${team1 ? "filled" : ""} ${team1 && team2 && team1 === team2 ? "error" : ""}`}>
            <div className="slot-label">Team 1</div>
            {team1 ? (
              <Link to={`/teams/${team1}`} className="selected-team" onClick={(e) => { e.preventDefault(); setTeam1(null); }}>
                {(() => {
                  const t = teams.find((x) => x.id === team1);
                  return t ? (
                    <>
                      <span className="team-avatar-small">{t.logoUrl ? <img src={t.logoUrl} alt="" /> : t.initials}</span>
                      <span>{t.name}</span>
                      <button className="remove-btn" onClick={(e) => { e.stopPropagation(); setTeam1(null); }} aria-label="Remove">×</button>
                    </>
                  ) : null;
                })()}
              </Link>
            ) : (
              <button className="add-team-btn" onClick={() => {}}>+ Add Team</button>
            )}
            {!team1 && (
              <div className="team-search-dropdown">
                <input
                  type="text"
                  placeholder="Search teams..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => {}}
                />
                <ul>
                  {filteredTeams.slice(0, 10).map((t) => (
                    <li key={t.id} onClick={() => handleSelect(t.id, 1)}>
                      <span>{t.initials}</span>
                      <span>{t.name}</span>
                      <small>#{t.rank} · {t.region}</small>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="vs-divider-small">VS</div>

          <div className={`team-slot ${team2 ? "filled" : ""}`}>
            <div className="slot-label">Team 2</div>
            {team2 ? (
              <Link to={`/teams/${team2}`} className="selected-team" onClick={(e) => { e.preventDefault(); setTeam2(null); }}>
                {(() => {
                  const t = teams.find((x) => x.id === team2);
                  return t ? (
                    <>
                      <span className="team-avatar-small">{t.logoUrl ? <img src={t.logoUrl} alt="" /> : t.initials}</span>
                      <span>{t.name}</span>
                      <button className="remove-btn" onClick={(e) => { e.stopPropagation(); setTeam2(null); }} aria-label="Remove">×</button>
                    </>
                  ) : null;
                })()}
              </Link>
            ) : (
              <button className="add-team-btn" onClick={() => {}}>+ Add Team</button>
            )}
            {!team2 && (
              <div className="team-search-dropdown">
                <input
                  type="text"
                  placeholder="Search teams..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <ul>
                  {filteredTeams.slice(0, 10).map((t) => (
                    <li key={t.id} onClick={() => handleSelect(t.id, 2)}>
                      <span>{t.initials}</span>
                      <span>{t.name}</span>
                      <small>#{t.rank} · {t.region}</small>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {canCompare && (
          <Link to={`/teams/${team1}/vs/${team2}`} className="button button-primary compare-btn">
            <ChevronRight size={16} />
            Compare {teams.find((t) => t.id === team1)?.name} vs {teams.find((t) => t.id === team2)?.name}
          </Link>
        )}
      </Card>

      <SectionHeading title="Popular Comparisons" />
      <div className="popular-comparisons">
        {[
          ["godlike", "soul"],
          ["orangutan", "revenant"],
          ["alpha7", "dplus"],
          ["4thrives", "sg"],
        ].map(([id1, id2]) => {
          const t1 = teams.find((t) => t.id === id1);
          const t2 = teams.find((t) => t.id === id2);
          if (!t1 || !t2) return null;
          return (
            <Link key={`${id1}-${id2}`} to={`/teams/${id1}/vs/${id2}`} className="popular-matchup">
              <span className="team-name">{t1.name}</span>
              <span className="vs-small">vs</span>
              <span className="team-name">{t2.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default TeamCompareSelector;