import type { PlayerProfileRecord } from "../data/players";

type Identity = Pick<PlayerProfileRecord, "id" | "name" | "aliases">;
const key = (name: string) => name.trim().toLowerCase();
const slug = (name: string) =>
  key(name)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export function indexPlayers<T extends Identity>(players: readonly T[]) {
  const ids = new Map<string, T | null>();
  const names = new Map<string, T | null>();
  const routes = new Map<string, T | null>();
  const add = (map: Map<string, T | null>, value: string, player: T) => {
    if (!value) return;
    map.set(value, map.has(value) && map.get(value) !== player ? null : player);
  };
  for (const player of players) {
    add(ids, player.id, player);
    for (const name of [player.name, ...player.aliases]) {
      add(names, key(name), player);
      add(routes, slug(name), player);
    }
  }
  return {
    // null denotes an ambiguous identity. undefined allows a roster-only page.
    route(value: string) {
      if (ids.has(value)) return ids.get(value);
      const candidate = routes.get(slug(value));
      return candidate && ids.get(candidate.id) !== candidate
        ? null
        : candidate;
    },
    name(value: string) {
      const player = names.get(key(value));
      if (ids.has(value) && ids.get(value) !== player) return null;
      return player && ids.get(player.id) !== player ? null : player;
    },
    link(value: string) {
      const player = this.name(value);
      if (player === null) return null;
      if (player) return encodeURIComponent(player.id);
      const fallback = slug(value);
      return fallback && !routes.has(fallback) && !ids.has(fallback)
        ? fallback
        : null;
    },
  };
}
