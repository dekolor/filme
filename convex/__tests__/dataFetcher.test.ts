import { afterEach, describe, test, expect, vi } from "vitest";
import { convexTest } from "convex-test";
import schema from "../schema";
import { internal } from "../_generated/api";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("fetchMoviesScheduled", () => {
  test("requests data until one year after today in Bucharest", async () => {
    // Given
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-31T23:30:00Z"));
    const fetchMock = vi.fn(async (url: string) => {
      const body = url.includes("/cinemas/with-event/")
        ? {
            cinemas: [
              {
                id: "1",
                groupId: "g",
                displayName: "Test Cinema",
                link: "https://www.cinemacity.ro/test",
                imageUrl: "https://www.cinemacity.ro/test.jpg",
                address: "Test",
                bookingUrl: null,
                blockOnlineSales: false,
                blockOnlineSalesUntil: null,
                latitude: 44.4,
                longitude: 26.1,
              },
            ],
          }
        : { dates: [] };
      return new Response(JSON.stringify({ body }));
    });
    vi.stubGlobal("fetch", fetchMock);
    const t = convexTest(schema);

    // When
    await t.action(internal.dataFetcher.fetchMoviesScheduled, {});

    // Then
    const urls = fetchMock.mock.calls.map(([url]) => url);
    expect(urls).toHaveLength(2);
    for (const url of urls) {
      expect(url).toContain("/until/2028-01-01?");
    }
  });
});
