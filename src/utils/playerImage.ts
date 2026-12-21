import { currentPlayers, getCurrentPlayerImage } from "../data/current";
import pubgmOfficialAssets from "../data/pubgm-official-assets.json" with { type: "json" };

const normalizePlayerName = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

const officialPlayerImages = new Map(
  (pubgmOfficialAssets as { players: { name: string; avatarPath: string | null }[] }).players
    .filter((player) => player.avatarPath)
    .map((player) => [normalizePlayerName(player.name), player.avatarPath as string]),
);

// Tournament records often publish the short in-game name while the official
// directory includes a team tag or suffix. Keep these verified aliases local
// so award cards and player profiles resolve to the same official portrait.
const officialPlayerAliases: Record<string, string> = {
  favian: "dkfavian",
  kam1kaze: "kam1kazed",
};
for (const [alias, officialName] of Object.entries(officialPlayerAliases)) {
  const image = officialPlayerImages.get(normalizePlayerName(officialName));
  if (image) officialPlayerImages.set(normalizePlayerName(alias), image);
}

const playerImages = new Map(
  currentPlayers
    .filter((player) => player.logoUrl)
    .map((player) => [normalizePlayerName(player.ign), player.logoUrl as string]),
);

export function getPlayerImage(name?: string) {
  if (!name) return undefined;
  const normalized = normalizePlayerName(name);
  return (
    getCurrentPlayerImage(name) ??
    playerImages.get(normalized) ??
    officialPlayerImages.get(normalized)
  );
}
