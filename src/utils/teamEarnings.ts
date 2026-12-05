import { tournamentPrizes, tournaments } from "../data";

interface TeamEarningsResult {
  totalEarnings: number;
  earningsByEvent: Array<{
    tournamentId: string;
    tournamentName: string;
    place: string;
    amount: number;
    amountFormatted: string;
  }>;
}

function parseIndianCurrency(amount: string): number {
  if (!amount || amount === "Award") return 0;
  const clean = amount
    .replace(/[₹,]/g, "")
    .replace(/\s+/g, "")
    .trim();
  const match = clean.match(/^([\d.]+)([LM]?)$/);
  if (!match) return 0;
  const value = parseFloat(match[1]);
  const suffix = match[2];
  if (suffix === "L") return value * 100000;
  if (suffix === "M") return value * 1000000;
  if (suffix === "Cr" || suffix === "CR" || suffix === "cr") return value * 10000000;
  return value;
}

export function calculateTeamEarnings(teamName: string): TeamEarningsResult {
  const normalizedTeamName = teamName.toLowerCase().replace(/[^a-z0-9]/g, "");
  const earningsByEvent: TeamEarningsResult["earningsByEvent"] = [];
  let totalEarnings = 0;

  for (const [tournamentId, prizeList] of Object.entries(tournamentPrizes)) {
    for (const prize of prizeList) {
      const placeLower = prize.place.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (placeLower.includes(normalizedTeamName)) {
        const amount = parseIndianCurrency(prize.amount);
        if (amount > 0) {
          totalEarnings += amount;
          const tournament = tournaments.find((t) => t.id === tournamentId);
          earningsByEvent.push({
            tournamentId,
            tournamentName: tournament?.name ?? tournamentId,
            place: prize.place,
            amount,
            amountFormatted: formatIndianCurrency(amount),
          });
        }
      }
    }
  }

  earningsByEvent.sort((a, b) => b.amount - a.amount);

  return { totalEarnings, earningsByEvent };
}

function formatIndianCurrency(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)}Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  }
  return `₹${amount.toLocaleString()}`;
}

export function getTeamEarningsDisplay(earnings: number): string {
  return formatIndianCurrency(earnings);
}