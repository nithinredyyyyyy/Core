import { describe, expect, it } from "vitest";
import { posterStageLabel } from "./posterStageLabel";

describe("poster stage caption", () => {
  it("does not repeat an archived group-stage name", () => {
    expect(
      posterStageLabel("Group Stage · Group A", "Group Stage · Group A", 1),
    ).toBe("Group Stage · Group A");
  });
  it("keeps a distinct group with the parent stage", () => {
    expect(posterStageLabel("Group Stage", "Group B", 2, "Group B")).toBe(
      "Group Stage · Group B",
    );
  });
  it("does not append a group already in the parent stage", () => {
    expect(
      posterStageLabel("Group Stage · Group A", "Group A", 2, "Group A"),
    ).toBe("Group Stage · Group A");
  });
  it("preserves ungrouped qualification stage names", () => {
    expect(posterStageLabel("The Gauntlet", "The Gauntlet standings", 1)).toBe(
      "The Gauntlet",
    );
  });
  it("keeps a distinct multi-view label", () => {
    expect(posterStageLabel("Semi Finals", "Day 2", 2)).toBe(
      "Semi Finals · Day 2",
    );
  });
});
