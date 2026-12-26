import { expect, it } from "vitest";
import { indexPlayers } from "./playerIdentity";

it("resolves exact IDs and unique aliases without merging ambiguous roster names", () => {
  const first = {
    id: "pro-a",
    name: "Ace",
    aliases: ["Shared", "Ace One", "pro-b"],
  };
  const second = { id: "pro-b", name: "Beta", aliases: ["shared"] };
  const index = indexPlayers([first, second]);
  expect(index.route("pro-b")).toBe(second);
  expect(index.link("pro-b")).toBeNull();
  expect(index.route("ace-one")).toBe(first);
  expect(index.link("ACE ONE")).toBe("pro-a");
  expect(index.name("shared")).toBeNull();
  expect(index.route("shared")).toBeNull();
  expect(index.link("Shared")).toBeNull();
  expect(index.name("AceOne")).toBeUndefined();
  expect(index.link("Roster Only")).toBe("roster-only");
});

it("does not resolve a duplicate ID through an alias", () => {
  const index = indexPlayers([
    { id: "duplicate", name: "Left", aliases: [] },
    { id: "duplicate", name: "Right", aliases: [] },
  ]);
  expect(index.route("duplicate")).toBeNull();
  expect(index.route("left")).toBeNull();
  expect(index.link("Right")).toBeNull();
});
