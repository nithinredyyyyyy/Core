import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { TournamentProgression } from "./TournamentProgression";

it("displays verified stage bands without fabricating recorded qualifiers", () => {
  render(
    <TournamentProgression
      tournamentId="skyesports-championship-2026"
      configured={[]}
      feedAvailable={false}
    />,
  );
  const section = screen.getByRole("region", {
    name: "Qualification progression",
  });
  expect(
    within(section).getByText("The Gauntlet: ranks 13–16 → The Vanguard"),
  ).toBeInTheDocument();
  expect(
    within(section).getByText("The Final Survival: ranks 5–16 → Eliminated"),
  ).toBeInTheDocument();
  expect(
    within(section).queryByText(/Recorded qualifiers:/),
  ).not.toBeInTheDocument();
});
it("renders saved rank rules for any tournament and hides stale or incomplete qualifications", () => {
  const rules = [
    {
      source: "Fixture",
      destination: "Final",
      start: 1,
      count: 2,
      field: 16,
      matches: 6,
      recordedTeams: ["Alpha", "Beta"],
    },
  ];
  const view = render(
    <TournamentProgression
      tournamentId="other"
      configured={rules}
      feedAvailable={true}
    />,
  );
  expect(
    screen.getByText("Recorded qualifiers: Alpha, Beta"),
  ).toBeInTheDocument();
  view.rerender(
    <TournamentProgression
      tournamentId="other"
      configured={rules}
      feedAvailable={false}
    />,
  );
  expect(screen.queryByText(/Recorded qualifiers:/)).not.toBeInTheDocument();
  view.rerender(
    <TournamentProgression
      tournamentId="other"
      configured={[{ ...rules[0], recordedTeams: ["Alpha"] }]}
      feedAvailable={true}
    />,
  );
  expect(
    screen.getByText("Qualification record incomplete; review pending."),
  ).toBeInTheDocument();
  view.rerender(
    <TournamentProgression
      tournamentId="unverified"
      configured={[]}
      feedAvailable={true}
    />,
  );
  expect(
    screen.getByText(
      "Stage advancement rules have not been verified or configured for this edition.",
    ),
  ).toBeInTheDocument();
});
