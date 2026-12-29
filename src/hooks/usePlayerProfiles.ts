import { playerProfiles } from "../data/players";

/**
 * The local indexed player catalog is bundled with the app. Returning it
 * synchronously removes the blank loading screen on first player-route visits
 * and works offline; the module is shared for every consumer.
 */
export function usePlayerProfiles() {
  return { profiles: playerProfiles, loaded: true };
}
