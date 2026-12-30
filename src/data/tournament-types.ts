export type TournamentStatus = "Live now" | "Upcoming" | "Completed";
export type TournamentVerificationStatus =
  "verified" | "partially_verified" | "pending_verification";

export type Tournament = {
  id: string;
  name: string;
  editionLabel?: string;
  archiveSeries?: string;
  archiveYear?: string;
  isArchiveEdition?: boolean;
  game: string;
  date: string;
  startDate?: string;
  endDate?: string;
  location: string;
  prize: string;
  status: TournamentStatus;
  /** True only when the current public catalogue response supplies a known status. */
  feedStatusVerified?: boolean;
  color: string;
  sourceUrl: string;
  sourceLabel: string;
  lastVerifiedAt?: string;
  dataStatus?: TournamentVerificationStatus;
  dataNotes?: string;
  asOf?: string;
  referenceUrls?: string[];
  teams?: number;
  tier?: string;
  winner?: string;
  runnerUp?: string;
  points?: number;
  description: string;
  mark: string;
  logoUrl?: string;
  organizer: string;
  format: string;
  formatDetail: string;
  broadcast: string;
  stages?: number;
  matches?: number;
  thirdPlace?: string;
  season?: string;
  competitionMode?: string;
  eventType?: string;
  confirmedTeams?: number;
  tabs?: TournamentTab[];
};

export type TournamentStanding = {
  rank: number;
  name: string;
  logoUrl?: string;
  points?: number;
  wins?: number;
  placementPoints?: number;
  eliminations?: number;
  bonusPoints?: number;
  matchesPlayed?: number;
};

export type TournamentPrize = { place: string; amount: string };
export type TournamentParticipant = {
  id?: string;
  name: string;
  route?: string;
  logoUrl?: string;
  country?: string;
  region?: string;
  qualifier?: string;
  group?: string;
  seed?: number;
};
export type TournamentRoster = {
  players: string[];
  substitutes?: string[];
  captain?: string;
};

export type TournamentScheduleStage = {
  stage: string;
  startDate: string;
  endDate?: string;
  dateLabel?: string;
  detail?: string;
};

export type TournamentPlayerMatchStat = {
  playerName: string;
  finishes: number;
  knocks?: number;
  assists?: number;
  survivalSeconds?: number;
};

export type TournamentMatchTeamResult = {
  teamName: string;
  placement: number;
  wwcd: boolean;
  eliminations: number;
  placementPoints: number;
  totalPoints: number;
  bonusPoints?: number;
  players?: TournamentPlayerMatchStat[];
};

export type TournamentMatchRecord = {
  id: string;
  matchNumber: number;
  date: string;
  map: string;
  stage: string;
  group?: string;
  teamResults: TournamentMatchTeamResult[];
};

export type TournamentScoringRules = {
  eliminationPointsPerFinish: number;
  placementPointsByRank: Record<string, number>;
  tieBreakers?: (
    "wins" | "placementPoints" | "eliminations" | "lastMatchHeadToHead"
  )[];
  notes?: string;
};

export type TournamentMatchCoverage = "partial" | "complete";

export type TournamentPlayerStat = {
  playerName: string;
  teamName: string;
  matches: number;
  finishes: number;
  knocks?: number;
  headshots?: number;
  grenadeFinishes?: number;
  averageSurvivalSeconds?: number;
};

export type PlayerCareerStats = {
  playerName: string;
  totalMatches: number;
  totalFinishes: number;
  totalKnocks: number;
  totalHeadshots: number;
  totalGrenadeFinishes: number;
  avgSurvivalSeconds: number;
  avgFinishesPerMatch: number;
  avgKnocksPerMatch: number;
  tournamentsPlayed: number;
  tournamentNames: string[];
  teamNames: string[];
  bestFinish: number | null;
  bestTournament: string | null;
};

export type TournamentAward = {
  award: string;
  player?: string;
  team?: string;
  prize?: string;
};

export type TournamentTab = {
  id: string;
  tab_key: string;
  tab_label: string;
  display_order: number;
  is_visible: boolean;
};

export type TournamentNewsReference = {
  title: string;
  url: string;
  articleId?: string;
  publishedAt?: string;
  summary?: string;
};

export type TournamentUpdate = {
  tournament: Partial<Tournament> & Pick<Tournament, "id">;
  schedule?: TournamentScheduleStage[];
  standings?: TournamentStanding[];
  stageStandings?: Array<{
    stage: string;
    standings: TournamentStanding[];
  }>;
  prizes?: TournamentPrize[];
  participants?: TournamentParticipant[];
  rosters?: Record<string, TournamentRoster>;
  scoringRules?: TournamentScoringRules;
  matchCoverage?: TournamentMatchCoverage;
  matchResults?: TournamentMatchRecord[];
  playerStats?: TournamentPlayerStat[];
  awards?: TournamentAward[];
  news?: TournamentNewsReference[];
};

export type ProgressionConditionType = "top_n" | "top_n_by_group" | "manual";

export type TournamentSeed = {
  id: string;
  tournamentId: string;
  stageId?: string;
  groupId?: string;
  teamId: string;
  teamName?: string;
  seedNumber: number;
  createdAt?: number;
  updatedAt?: number;
};

export type TournamentProgressionRule = {
  id: string;
  tournamentId: string;
  fromStageId: string;
  fromStage?: string;
  toStageId: string;
  toStage?: string;
  advanceCount: number;
  conditionType: ProgressionConditionType;
  groupId?: string;
  groupName?: string;
  createdAt?: number;
  updatedAt?: number;
};

export type TournamentAdvancement = {
  id: string;
  tournamentId: string;
  teamId: string;
  teamName?: string;
  fromStageId: string;
  toStageId: string;
  matchId?: string;
  advancedAt?: number;
};
