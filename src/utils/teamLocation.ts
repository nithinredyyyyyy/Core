import type { Team } from "../data";

const countryRegionAliases: Record<string, string[]> = {
  Argentina: ["ar"], Bangladesh: ["bd"], Brazil: ["br"], China: ["cn"],
  India: ["in"], Indonesia: ["id"], Iraq: ["iq"], Japan: ["jp"],
  Kazakhstan: ["kz"], Malaysia: ["my"], Mongolia: ["mn"], Nepal: ["np"],
  Pakistan: ["pk"], Romania: ["ro"], Russia: ["ru"], "Saudi Arabia": ["sa"],
  "South Korea": ["kr", "korea"], Thailand: ["th"], Türkiye: ["tr", "turkey"],
  Ukraine: ["ua"], "United States": ["us"], Uzbekistan: ["uz"], Vietnam: ["vn"],
};

export function teamLocationLabel(team: Pick<Team, "country" | "region">): string {
  const country = team.country?.trim();
  const region = team.region?.trim();
  if (!country) return region || "—";
  if (!region) return country;
  const normalizedRegion = region.toLowerCase();
  const aliases = countryRegionAliases[country] ?? [];
  return normalizedRegion === country.toLowerCase() || aliases.includes(normalizedRegion)
    ? country
    : `${country} · ${region}`;
}
