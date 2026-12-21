import { useState, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Search, X } from "lucide-react";
import { teams } from "../../data";
import { PageHeader, SectionHeading, Card } from "../../features/ui";

function TeamCompareSelector() {
  const [team1, setTeam1] = useState<string | null>(null);
  const [team2, setTeam2] = useState<string | null>(null);
  const [query1, setQuery1] = useState("");
  const [query2, setQuery2] = useState("");
  const searchInput1 = useRef<HTMLInputElement>(null);
  const searchInput2 = useRef<HTMLInputElement>(null);

  const filteredTeams1 = useMemo(() => {
    const term = query1.trim().toLowerCase();
    return teams
      .filter(
        (t) =>
          !term ||
          t.name.toLowerCase().includes(term) ||
          t.region.toLowerCase().includes(term),
      )
      .sort((a, b) => a.rank - b.rank);
  }, [query1]);

  const filteredTeams2 = useMemo(() => {
    const term = query2.trim().toLowerCase();
    return teams
      .filter(
        (t) =>
          !term ||
          t.name.toLowerCase().includes(term) ||
          t.region.toLowerCase().includes(term),
      )
      .sort((a, b) => a.rank - b.rank);
  }, [query2]);

  const handleSelect = (teamId: string, slot: 1 | 2) => {
    if (slot === 1) {
      if (teamId === team2) {
        setTeam2(team1);
      }
      setTeam1(teamId);
      setQuery1("");
    } else {
      if (teamId === team1) {
        setTeam1(team2);
      }
      setTeam2(teamId);
      setQuery2("");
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
          <div
            className={`team-slot ${team1 ? "filled" : ""} ${team1 && team2 && team1 === team2 ? "error" : ""}`}
          >
            <div className="slot-label">Team 1</div>
            {team1 ? (
              <div className="selected-team">
                {(() => {
                  const t = teams.find((x) => x.id === team1);
                  return t ? (
                    <>
                      <span className="team-avatar-small">
                        {t.logoUrl ? (
                          <img src={t.logoUrl} alt="" />
                        ) : (
                          t.initials
                        )}
                      </span>
                      <span>{t.name}</span>
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => setTeam1(null)}
                        aria-label="Remove"
                      >
                        <X size={16} />
                      </button>
                    </>
                  ) : null;
                })()}
              </div>
            ) : (
              <button
                type="button"
                className="add-team-btn"
                onClick={() => searchInput1.current?.focus()}
              >
                + Add Team
              </button>
            )}
            {!team1 && (
              <div className="team-search-dropdown">
                <div className="search-input-wrapper">
                  <Search size={16} />
                  <input
                    ref={searchInput1}
                    type="text"
                    placeholder="Search teams..."
                    value={query1}
                    onChange={(e) => setQuery1(e.target.value)}
                  />
                </div>
                <ul>
                  {filteredTeams1.slice(0, 10).map((t) => (
                    <li key={t.id} onClick={() => handleSelect(t.id, 1)}>
                      <span>{t.initials}</span>
                      <span>{t.name}</span>
                      <small>
                        #{t.rank} · {t.region}
                      </small>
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
              <div className="selected-team">
                {(() => {
                  const t = teams.find((x) => x.id === team2);
                  return t ? (
                    <>
                      <span className="team-avatar-small">
                        {t.logoUrl ? (
                          <img src={t.logoUrl} alt="" />
                        ) : (
                          t.initials
                        )}
                      </span>
                      <span>{t.name}</span>
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => setTeam2(null)}
                        aria-label="Remove"
                      >
                        <X size={16} />
                      </button>
                    </>
                  ) : null;
                })()}
              </div>
            ) : (
              <button
                type="button"
                className="add-team-btn"
                onClick={() => searchInput2.current?.focus()}
              >
                + Add Team
              </button>
            )}
            {!team2 && (
              <div className="team-search-dropdown">
                <div className="search-input-wrapper">
                  <Search size={16} />
                  <input
                    ref={searchInput2}
                    type="text"
                    placeholder="Search teams..."
                    value={query2}
                    onChange={(e) => setQuery2(e.target.value)}
                  />
                </div>
                <ul>
                  {filteredTeams2.slice(0, 10).map((t) => (
                    <li key={t.id} onClick={() => handleSelect(t.id, 2)}>
                      <span>{t.initials}</span>
                      <span>{t.name}</span>
                      <small>
                        #{t.rank} · {t.region}
                      </small>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {canCompare && (
          <Link
            to={`/teams/${team1}/vs/${team2}`}
            className="button button-primary compare-btn"
          >
            <ChevronRight size={16} />
            Compare {teams.find((t) => t.id === team1)?.name} vs{" "}
            {teams.find((t) => t.id === team2)?.name}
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
            <Link
              key={`${id1}-${id2}`}
              to={`/teams/${id1}/vs/${id2}`}
              className="popular-matchup"
            >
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
