import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it, vi } from "vitest";

// Route matching does not invoke the server-side AI gateway.
vi.mock("@/lib/ai.functions", () => ({ analyzeImage: vi.fn(), compareImages: vi.fn() }));

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
  it.each([
    ["/overview", "/overview"],
    ["/explore", "/explore"],
    ["/analyze", "/analyze"],
    ["/compare", "/compare"],
    ["/dashboard", "/dashboard"],
    ["/alerts", "/alerts"],
    ["/buildings/11111111-1111-4111-8111-111111111111", "/buildings/$id"],
    ["/account", "/account"],
  ])("matches the advertised route %s", (path, expected) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(expected);
  });
});
