-- Core Esports D1 Database Schema
-- Migration 0001: Initial schema

-- Admin users
CREATE TABLE admin_users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    last_login_at INTEGER
);

-- Sessions for authentication
CREATE TABLE admin_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    ip_address TEXT,
    user_agent TEXT
);

-- Tournaments
CREATE TABLE tournaments (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    edition_label TEXT,
    archive_series TEXT,
    archive_year TEXT,
    is_archive_edition INTEGER DEFAULT 0,
    game TEXT NOT NULL,
    date TEXT NOT NULL,
    start_date TEXT,
    end_date TEXT,
    location TEXT NOT NULL,
    prize TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('Live now', 'Upcoming', 'Completed')),
    color TEXT NOT NULL,
    source_url TEXT NOT NULL,
    source_label TEXT NOT NULL,
    last_verified_at TEXT,
    data_status TEXT CHECK (data_status IN ('verified', 'partially_verified', 'pending_verification')),
    data_notes TEXT,
    as_of TEXT,
    reference_urls TEXT, -- JSON array
    teams_count INTEGER,
    tier TEXT,
    winner TEXT,
    runner_up TEXT,
    points INTEGER,
    description TEXT NOT NULL,
    mark TEXT NOT NULL,
    logo_url TEXT,
    organizer TEXT NOT NULL,
    format TEXT NOT NULL,
    format_detail TEXT NOT NULL,
    broadcast TEXT NOT NULL,
    stages_count INTEGER,
    matches_count INTEGER,
    third_place TEXT,
    season TEXT,
    competition_mode TEXT,
    event_type TEXT,
    confirmed_teams INTEGER,
    published INTEGER DEFAULT 0,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    created_by TEXT REFERENCES admin_users(id),
    updated_by TEXT REFERENCES admin_users(id)
);

-- Tournament scoring rules
CREATE TABLE tournament_scoring_rules (
    tournament_id TEXT PRIMARY KEY REFERENCES tournaments(id) ON DELETE CASCADE,
    elimination_points_per_finish REAL NOT NULL DEFAULT 1,
    placement_points_by_rank TEXT NOT NULL, -- JSON object
    tie_breakers TEXT, -- JSON array
    notes TEXT,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_by TEXT REFERENCES admin_users(id)
);

-- Tournament stages
CREATE TABLE tournament_stages (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    stage_name TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT,
    date_label TEXT,
    detail TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

-- Tournament groups
CREATE TABLE tournament_groups (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    stage_id TEXT REFERENCES tournament_stages(id) ON DELETE SET NULL,
    group_name TEXT NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

-- Teams
CREATE TABLE teams (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    game TEXT NOT NULL,
    region TEXT NOT NULL,
    rank INTEGER,
    points INTEGER DEFAULT 0,
    trend TEXT,
    initials TEXT NOT NULL,
    accent TEXT NOT NULL,
    highlights TEXT, -- JSON array
    logo_url TEXT,
    earnings INTEGER DEFAULT 0,
    organization_id TEXT, -- For tracking organization identity across sponsor changes
    published INTEGER DEFAULT 1,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    created_by TEXT REFERENCES admin_users(id),
    updated_by TEXT REFERENCES admin_users(id)
);

-- Team aliases (for sponsor name changes)
CREATE TABLE team_aliases (
    id TEXT PRIMARY KEY,
    team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    alias TEXT NOT NULL,
    start_date TEXT,
    end_date TEXT,
    is_primary INTEGER DEFAULT 0,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

-- Players
CREATE TABLE players (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    aliases TEXT, -- JSON array
    current_team_id TEXT REFERENCES teams(id) ON DELETE SET NULL,
    role TEXT,
    nationality TEXT,
    date_of_birth TEXT,
    logo_url TEXT,
    published INTEGER DEFAULT 1,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    created_by TEXT REFERENCES admin_users(id),
    updated_by TEXT REFERENCES admin_users(id)
);

-- Team rosters (historical)
CREATE TABLE team_rosters (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    stage_id TEXT REFERENCES tournament_stages(id) ON DELETE SET NULL,
    captain_player_id TEXT REFERENCES players(id) ON DELETE SET NULL,
    players TEXT NOT NULL, -- JSON array of player IDs
    substitutes TEXT, -- JSON array of player IDs
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_by TEXT REFERENCES admin_users(id)
);

-- Matches
CREATE TABLE matches (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    stage_id TEXT REFERENCES tournament_stages(id) ON DELETE SET NULL,
    group_id TEXT REFERENCES tournament_groups(id) ON DELETE SET NULL,
    match_number INTEGER NOT NULL,
    date TEXT NOT NULL,
    map TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'completed', 'cancelled')),
    published INTEGER DEFAULT 0,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    created_by TEXT REFERENCES admin_users(id),
    updated_by TEXT REFERENCES admin_users(id)
);

-- Match participating teams
CREATE TABLE match_teams (
    id TEXT PRIMARY KEY,
    match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    seed INTEGER,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

-- Match results
CREATE TABLE match_results (
    id TEXT PRIMARY KEY,
    match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    placement INTEGER NOT NULL,
    wwcd INTEGER DEFAULT 0,
    eliminations INTEGER NOT NULL DEFAULT 0,
    placement_points REAL NOT NULL DEFAULT 0,
    elimination_points REAL NOT NULL DEFAULT 0,
    bonus_points REAL NOT NULL DEFAULT 0,
    total_points REAL NOT NULL DEFAULT 0,
    player_stats TEXT, -- JSON array
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'corrected')),
    published_at INTEGER,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    created_by TEXT REFERENCES admin_users(id),
    updated_by TEXT REFERENCES admin_users(id),
    UNIQUE(match_id, team_id)
);

-- Overall standings (auto-calculated, but stored for performance)
CREATE TABLE overall_standings (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    rank INTEGER NOT NULL,
    matches_played INTEGER NOT NULL DEFAULT 0,
    wwcd_count INTEGER NOT NULL DEFAULT 0,
    placement_points_total REAL NOT NULL DEFAULT 0,
    elimination_points_total REAL NOT NULL DEFAULT 0,
    total_points REAL NOT NULL DEFAULT 0,
    recent_form TEXT, -- JSON array of recent match points
    rank_movement INTEGER DEFAULT 0,
    calculated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    UNIQUE(tournament_id, team_id)
);

-- Tournament prizes
CREATE TABLE tournament_prizes (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    place TEXT NOT NULL,
    amount TEXT NOT NULL,
    team_id TEXT REFERENCES teams(id) ON DELETE SET NULL,
    player_id TEXT REFERENCES players(id) ON DELETE SET NULL,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

-- Tournament awards
CREATE TABLE tournament_awards (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    award TEXT NOT NULL,
    player_id TEXT REFERENCES players(id) ON DELETE SET NULL,
    team_id TEXT REFERENCES teams(id) ON DELETE SET NULL,
    prize TEXT,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

-- News articles
CREATE TABLE news_articles (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    read_time TEXT,
    summary TEXT NOT NULL,
    content TEXT,
    source_url TEXT NOT NULL,
    source_label TEXT NOT NULL,
    image_url TEXT,
    published INTEGER DEFAULT 0,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    created_by TEXT REFERENCES admin_users(id),
    updated_by TEXT REFERENCES admin_users(id)
);

-- Calendar events
CREATE TABLE calendar_events (
    id TEXT PRIMARY KEY,
    day TEXT NOT NULL,
    month TEXT NOT NULL,
    title TEXT NOT NULL,
    meta TEXT,
    source_url TEXT NOT NULL,
    tournament_id TEXT REFERENCES tournaments(id) ON DELETE SET NULL,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

-- Audit log
CREATE TABLE audit_logs (
    id TEXT PRIMARY KEY,
    entity_type TEXT NOT NULL, -- 'tournament', 'match', 'team', 'player', 'result', etc.
    entity_id TEXT NOT NULL,
    action TEXT NOT NULL, -- 'create', 'update', 'delete', 'publish', 'unpublish'
    old_values TEXT, -- JSON
    new_values TEXT, -- JSON
    user_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
    ip_address TEXT,
    user_agent TEXT,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

-- Indexes
CREATE INDEX idx_tournaments_status ON tournaments(status);
CREATE INDEX idx_tournaments_game ON tournaments(game);
CREATE INDEX idx_tournaments_published ON tournaments(published);
CREATE INDEX idx_tournament_stages_tournament ON tournament_stages(tournament_id);
CREATE INDEX idx_tournament_groups_tournament ON tournament_groups(tournament_id);
CREATE INDEX idx_tournament_groups_stage ON tournament_groups(stage_id);
CREATE INDEX idx_teams_game ON teams(game);
CREATE INDEX idx_teams_region ON teams(region);
CREATE INDEX idx_teams_published ON teams(published);
CREATE INDEX idx_teams_organization ON teams(organization_id);
CREATE INDEX idx_team_aliases_team ON team_aliases(team_id);
CREATE INDEX idx_players_team ON players(current_team_id);
CREATE INDEX idx_team_rosters_tournament ON team_rosters(tournament_id);
CREATE INDEX idx_team_rosters_team ON team_rosters(team_id);
CREATE INDEX idx_matches_tournament ON matches(tournament_id);
CREATE INDEX idx_matches_stage ON matches(stage_id);
CREATE INDEX idx_matches_group ON matches(group_id);
CREATE INDEX idx_matches_status ON matches(status);
CREATE INDEX idx_match_teams_match ON match_teams(match_id);
CREATE INDEX idx_match_teams_team ON match_teams(team_id);
CREATE INDEX idx_match_results_match ON match_results(match_id);
CREATE INDEX idx_match_results_team ON match_results(team_id);
CREATE INDEX idx_match_results_status ON match_results(status);
CREATE INDEX idx_overall_standings_tournament ON overall_standings(tournament_id);
CREATE INDEX idx_overall_standings_team ON overall_standings(team_id);
CREATE INDEX idx_tournament_prizes_tournament ON tournament_prizes(tournament_id);
CREATE INDEX idx_tournament_awards_tournament ON tournament_awards(tournament_id);
CREATE INDEX idx_news_published ON news_articles(published);
CREATE INDEX idx_calendar_events_month ON calendar_events(month);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_admin_sessions_user ON admin_sessions(user_id);
CREATE INDEX idx_admin_sessions_expires ON admin_sessions(expires_at);