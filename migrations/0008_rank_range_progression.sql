-- Explicit overall rank intervals, with completeness gates. A legacy reader sees a manual rule.
ALTER TABLE tournament_progression_rules ADD COLUMN rank_start INTEGER CHECK (rank_start IS NULL OR (condition_type = 'manual' AND rank_start > 0));
ALTER TABLE tournament_progression_rules ADD COLUMN expected_teams INTEGER CHECK (expected_teams IS NULL OR expected_teams > 0);
ALTER TABLE tournament_progression_rules ADD COLUMN destination_teams INTEGER CHECK (destination_teams IS NULL OR destination_teams > 0);
ALTER TABLE tournament_progression_rules ADD COLUMN matches_per_team INTEGER CHECK (matches_per_team IS NULL OR matches_per_team > 0);
-- Fail migration on existing conflicts for review; SQL NULL otherwise permits duplicate slots.
CREATE UNIQUE INDEX idx_tournament_stage_seed_slot_ungrouped ON tournament_seeds(tournament_id,stage_id,seed_number) WHERE group_id IS NULL AND stage_id IS NOT NULL;
