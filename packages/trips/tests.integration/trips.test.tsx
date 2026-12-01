import { render, screen, within } from "@testing-library/react";
import type { MockProviders } from "@waypoint/mocks/mock-providers/mock-providers";
import { errorsForScenarios } from "@waypoint/mocks/scenarios/scenarios";
import { setMockProviders } from "@waypoint/providers/set-mock-providers";
import { today } from "@waypoint/providers/today";
import { Component, type ReactNode } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import Loading from "../src/loading";
import Page from "../src/page";

// The Next.js runtime that a test has no request for.
const url = vi.hoisted(() => ({ searchParams: new URLSearchParams() }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useSearchParams: () => url.searchParams,
}));
vi.mock("next/server", () => ({ connection: async () => {} }));
// A fixed date, so that each trip's status does not change over time.
vi.mock("@waypoint/providers/today", () => ({ today: vi.fn() }));

let providers: MockProviders;

beforeEach(() => {
  providers = setMockProviders({ latencyMs: 0 });
  url.searchParams = new URLSearchParams();
  vi.mocked(today).mockReturnValue("2026-12-01");
});

afterEach(() => {
  vi.restoreAllMocks();
});

// Stands in for the app's `error.tsx`.
class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? <p>The page failed</p> : this.props.children;
  }
}

const renderPage = async () =>
  render(<ErrorBoundary>{await Page()}</ErrorBoundary>);

const tripNames = async () =>
  (await screen.findAllByRole("heading", { level: 2 })).map(
    (heading) => heading.textContent,
  );

test("lists the trips that are not archived, latest first", async () => {
  await renderPage();

  expect(
    screen.getByRole("heading", { level: 1, name: "Trips" }),
  ).toBeDefined();
  expect(await tripNames()).toEqual([
    "Kyoto and Hong Kong",
    "Spring in Japan",
    "Hanoi and Da Lat",
    "A day in Da Lat",
    "New Year in Saigon and Da Lat",
  ]);
});

test("shows each trip's dates, status, and destinations", async () => {
  vi.mocked(today).mockReturnValue("2027-01-01");
  await renderPage();

  const card = (name: string) => {
    const heading = screen.getByRole("heading", { level: 2, name });
    const found = heading.closest<HTMLElement>("[data-slot=card]");
    if (!found) throw new Error(`No card for ${name}`);
    return within(found);
  };
  await tripNames();
  // Testing Library reads the thin spaces around the dash as normal ones.
  expect(
    card("Kyoto and Hong Kong").getByText("28 May – 4 Jun 2027"),
  ).toBeDefined();
  expect(card("Kyoto and Hong Kong").getByText("Upcoming")).toBeDefined();
  expect(card("A day in Da Lat").getByText("14 Feb 2027")).toBeDefined();
  expect(
    card("New Year in Saigon and Da Lat").getByText("Ongoing"),
  ).toBeDefined();
  expect(
    card("New Year in Saigon and Da Lat").getByText("28 Dec 2026 – 3 Jan 2027"),
  ).toBeDefined();
  expect(
    card("Hanoi and Da Lat")
      .getAllByRole("listitem")
      .map((item) => item.textContent?.replace("→", "").trim()),
  ).toEqual(["Hanoi", "Da Lat", "Hanoi"]);
});

test("shows that the trips are past once they end", async () => {
  vi.mocked(today).mockReturnValue("2027-07-01");
  await renderPage();

  await tripNames();
  expect(screen.getAllByText("Past")).toHaveLength(5);
});

test("shows the page of trips that the URL names", async () => {
  const { nextCursor = "" } = await providers.trips.listTrips({ limit: 2 });
  url.searchParams = new URLSearchParams({ page: nextCursor });
  await renderPage();

  expect(await tripNames()).toEqual([
    "Hanoi and Da Lat",
    "A day in Da Lat",
    "New Year in Saigon and Da Lat",
  ]);
});

test("links to the next page when there are more trips than fit", async () => {
  for (let day = 10; day < 26; day += 1) {
    await providers.trips.createTrip({
      name: `Trip ${day}`,
      destinationIds: ["1581130"],
      startDate: `2028-01-${day}`,
      endDate: `2028-01-${day}`,
    });
  }
  await renderPage();

  expect(await tripNames()).toHaveLength(20);
  const next = screen.getByRole("link", { name: "Next page" });
  expect(next.getAttribute("href")).toMatch(/^\/trips\?page=.+/);
});

test("shows the first page for a page that no longer exists", async () => {
  url.searchParams = new URLSearchParams({ page: "not a cursor" });
  await renderPage();

  expect(await tripNames()).toHaveLength(5);
});

test("says when there are no trips", async () => {
  const { trips } = await providers.trips.listTrips({});
  for (const trip of trips) await providers.trips.archiveTrip(trip);
  await renderPage();

  expect(await screen.findByText("No trips yet")).toBeDefined();
  expect(screen.queryByRole("list")).toBeNull();
});

test("throws an error for the app's error boundary", async () => {
  setMockProviders({
    latencyMs: 0,
    errors: errorsForScenarios(["trips-down"]),
  });
  // React reports an error that a boundary catches.
  vi.spyOn(console, "error").mockImplementation(() => {});
  await renderPage();

  expect(await screen.findByText("The page failed")).toBeDefined();
});

test("says that the trips are loading", async () => {
  await renderPage();

  expect(screen.getByRole("status").textContent).toBe("Loading trips");
  await tripNames();
});

test("shows the loading state while the route loads", () => {
  render(<Loading />);

  expect(
    screen.getByRole("heading", { level: 1, name: "Trips" }),
  ).toBeDefined();
  expect(screen.getByRole("status").textContent).toBe("Loading trips");
});
