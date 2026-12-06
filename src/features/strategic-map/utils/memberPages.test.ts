import { expect, it, vi } from "vitest";
import { loadMapMemberPages } from "./memberPages";
it("continues when the API row cap is smaller than the requested range", async () => {
  const load = vi.fn().mockResolvedValueOnce([{ id: "a" }, { id: "b" }]).mockResolvedValueOnce([{ id: "c" }]).mockResolvedValueOnce([]);
  expect(await loadMapMemberPages(load)).toHaveLength(3);
  expect(load.mock.calls).toEqual([[0,199],[2,201],[3,202]]);
});
it("loads beyond the first response page without dropping contacts", async () => {
  const load = vi
    .fn()
    .mockResolvedValueOnce(
      Array.from({ length: 200 }, (_, i) => ({ id: String(i) })),
    )
    .mockResolvedValueOnce([{ id: "last" }])
    .mockResolvedValueOnce([]);
  const result = await loadMapMemberPages(load);
  expect(result).toHaveLength(201);
  expect(load.mock.calls).toEqual([
    [0, 199],
    [200, 399],
    [201, 400],
  ]);
});
