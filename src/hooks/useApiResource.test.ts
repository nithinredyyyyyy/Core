import { expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useApiResource } from "./useApiResource";

it("keeps the newest result when an older refresh finishes later", async () => {
  let resolveFirst!: (v: string) => void;
  let resolveSecond!: (v: string) => void;
  const load = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise<string>((r) => {
          resolveFirst = r;
        }),
    )
    .mockImplementationOnce(
      () =>
        new Promise<string>((r) => {
          resolveSecond = r;
        }),
    );
  const { result } = renderHook(() => useApiResource(load, "seed"));
  await waitFor(() => expect(load).toHaveBeenCalledTimes(1));
  act(() => result.current.reload());
  await act(async () => {
    resolveSecond("newest");
  });
  expect(result.current.data).toBe("newest");
  await act(async () => {
    resolveFirst("older");
  });
  expect(result.current.data).toBe("newest");
  expect(result.current.loading).toBe(false);
});

it("records only successful requests and retains the last checked time offline", async () => {
  const load = vi
    .fn()
    .mockResolvedValueOnce("fresh")
    .mockRejectedValueOnce(new Error("Offline"));
  const { result } = renderHook(() => useApiResource(load, "seed"));
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.data).toBe("fresh");
  const checked = result.current.lastSuccessAt;
  expect(typeof checked).toBe("number");
  act(() => result.current.reload());
  await waitFor(() => expect(result.current.error).toBe("Offline"));
  expect(result.current.data).toBe("fresh");
  expect(result.current.lastSuccessAt).toBe(checked);
});
