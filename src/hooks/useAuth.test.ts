import { afterEach, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useAuth } from "./useAuth";
const fixture = {
  id: "tester",
  name: "Fixture Admin",
  role: "admin",
  email: "test@example.invalid",
};
afterEach(() => vi.unstubAllGlobals());
it("sends a JSON logout request and clears the local state only on success", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response(JSON.stringify({ user: fixture })))
    .mockResolvedValueOnce(new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", fetcher);
  const { result } = renderHook(() => useAuth());
  await waitFor(() => expect(result.current.user).toEqual(fixture));
  await act(async () => {
    await result.current.logout();
  });
  expect(fetcher).toHaveBeenLastCalledWith(
    "/api/auth/logout",
    expect.objectContaining({
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    }),
  );
  expect(result.current.user).toBeNull();
  expect(result.current.logoutError).toBeNull();
});
it("does not claim logout succeeded when the server failed to revoke it", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response(JSON.stringify({ user: fixture })))
    .mockResolvedValueOnce(new Response("{}", { status: 500 }));
  vi.stubGlobal("fetch", fetcher);
  const { result } = renderHook(() => useAuth());
  await waitFor(() => expect(result.current.user).toEqual(fixture));
  await act(async () => {
    await result.current.logout();
  });
  expect(result.current.user).toEqual(fixture);
  expect(result.current.logoutError).toContain("Please try again");
});
