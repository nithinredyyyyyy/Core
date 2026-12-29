import { afterEach, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AdminDashboard } from "./AdminDashboard";
const stats = {
  tournaments: 1,
  teams: 16,
  players: 64,
  matches: 1,
  published_tournaments: 1,
  live_tournaments: 0,
  upcoming_tournaments: 0,
  completed_tournaments: 1,
  pending_results: 0,
  pending_news: 0,
};
afterEach(() => vi.unstubAllGlobals());
it("shows an explicit error for incomplete dashboard data and retries without crashing", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response("{}", { status: 200 }))
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ stats, recent_activity: [] }), {
        status: 200,
      }),
    );
  vi.stubGlobal("fetch", fetcher);
  render(
    <MemoryRouter>
      <AdminDashboard />
    </MemoryRouter>,
  );
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Dashboard figures are unavailable, not zero",
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Retry dashboard" }),
  );
  await waitFor(() =>
    expect(screen.queryByRole("alert")).not.toBeInTheDocument(),
  );
  expect(await screen.findByText("Active organizations")).toBeInTheDocument();
});
