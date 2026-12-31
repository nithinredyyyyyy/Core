import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchTournamentResults } from "../utils/api";
import { useTournamentStandings } from "./useTournamentStandings";

vi.mock("../utils/api", () => ({ fetchTournamentResults: vi.fn() }));
const fetchResults = vi.mocked(fetchTournamentResults);
const first = {
  rows: [],
  stages: [],
  stageFeedAvailable: false,
  calculatedAt: "first",
};
const second = { ...first, calculatedAt: "second" };

describe("standings network recovery", () => {
  beforeEach(() => {
    fetchResults.mockReset();
    vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("recovers a failed completed event on explicit retry", async () => {
    fetchResults
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(first);
    const { result } = renderHook(() => useTournamentStandings("cup", false));
    await waitFor(() => expect(result.current.standingsError).toBe(true));
    expect(result.current.snapshot).toBeUndefined();
    act(() => result.current.retryStandings());
    await waitFor(() =>
      expect(result.current.snapshot?.calculatedAt).toBe("first"),
    );
    expect(result.current.standingsError).toBe(false);
    act(() => window.dispatchEvent(new Event("online")));
    expect(fetchResults).toHaveBeenCalledTimes(2);
  });

  it("retains a previous snapshot and refreshes immediately when the network returns", async () => {
    fetchResults
      .mockResolvedValueOnce(first)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(second);
    const { result } = renderHook(() => useTournamentStandings("cup", true));
    await waitFor(() =>
      expect(result.current.snapshot?.calculatedAt).toBe("first"),
    );
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    await waitFor(() => expect(result.current.standingsError).toBe(true));
    expect(result.current.snapshot?.calculatedAt).toBe("first");
    act(() => window.dispatchEvent(new Event("online")));
    await waitFor(() =>
      expect(result.current.snapshot?.calculatedAt).toBe("second"),
    );
    expect(result.current.standingsError).toBe(false);
    expect(fetchResults).toHaveBeenCalledTimes(3);
  });

  it("consumes one reconnect hint after a pending completed-event request times out", async () => {
    let rejectPending!: (error: Error) => void;
    let resolveRetry!: (value: typeof second) => void;
    fetchResults
      .mockImplementationOnce(
        () =>
          new Promise((_, reject) => {
            rejectPending = reject;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRetry = resolve;
          }),
      );
    const { result } = renderHook(() => useTournamentStandings("cup", false));
    await waitFor(() => expect(fetchResults).toHaveBeenCalledTimes(1));
    act(() => {
      window.dispatchEvent(new Event("online"));
      window.dispatchEvent(new Event("online"));
    });
    expect(fetchResults).toHaveBeenCalledTimes(1);
    await act(async () => rejectPending(new Error("timeout")));
    await waitFor(() => expect(fetchResults).toHaveBeenCalledTimes(2));
    expect(result.current.standingsError).toBe(true);
    expect(result.current.snapshot).toBeUndefined();
    await act(async () => resolveRetry(second));
    expect(result.current.standingsError).toBe(false);
    expect(result.current.snapshot?.calculatedAt).toBe("second");
    act(() => window.dispatchEvent(new Event("online")));
    expect(fetchResults).toHaveBeenCalledTimes(2);
  });

  it("discards a pending reconnect hint when the original request succeeds", async () => {
    let resolvePending!: (value: typeof first) => void;
    fetchResults.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolvePending = resolve;
        }),
    );
    const { result } = renderHook(() => useTournamentStandings("cup", false));
    await waitFor(() => expect(fetchResults).toHaveBeenCalledTimes(1));
    act(() => window.dispatchEvent(new Event("online")));
    await act(async () => resolvePending(first));
    expect(result.current.snapshot?.calculatedAt).toBe("first");
    expect(result.current.standingsError).toBe(false);
    expect(fetchResults).toHaveBeenCalledTimes(1);
  });

  it("ignores a late response for the previous tournament", async () => {
    let resolvePrevious!: (value: typeof first) => void;
    fetchResults
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolvePrevious = resolve;
          }),
      )
      .mockResolvedValueOnce(second);
    const { result, rerender } = renderHook(
      ({ id }) => useTournamentStandings(id, false),
      { initialProps: { id: "first-cup" } },
    );
    rerender({ id: "second-cup" });
    await waitFor(() => expect(result.current.snapshot?.id).toBe("second-cup"));
    await act(async () => resolvePrevious(first));
    expect(result.current.snapshot?.calculatedAt).toBe("second");
  });
});
