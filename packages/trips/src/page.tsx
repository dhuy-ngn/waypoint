"use client";

import type { TripPage } from "@waypoint/contracts/trip";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@waypoint/shadcn-ui/components/empty";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Layout from "./layout";
import { TripList } from "./list/trip-list";
import Loading from "./loading";

// The query key for the page to show. Its value is the API's cursor.
const PAGE_PARAM = "page";

export type PageProps = {
  /**
   * Loads a page of trips from the server, such as a Server Action that calls
   * `getTripPage`. Called again when the page in the URL changes.
   */
  listTrips: (cursor: string | undefined) => Promise<TripPage>;
  /** Today's `YYYY-MM-DD` date, which sets each trip's status. */
  today: string;
  /** The path of this page, such as `/trips`. A trip's page is under it. */
  path: string;
};

// What the last call gave, for the cursor that it was for.
type Loaded = { cursor: string | undefined } & (
  | { tripPage: TripPage }
  | { error: unknown }
);

/**
 * The trips that are not archived, a page at a time, from the `page` query
 * key. An error is thrown, for the app's error boundary to show.
 */
export default function Page({ listTrips, today, path }: PageProps) {
  const cursor = useSearchParams().get(PAGE_PARAM) ?? undefined;
  const [loaded, setLoaded] = useState<Loaded>();

  useEffect(() => {
    // Ignores a call that finishes after the page in the URL has changed.
    let current = true;
    listTrips(cursor).then(
      (tripPage) => {
        if (current) setLoaded({ cursor, tripPage });
      },
      (error: unknown) => {
        if (current) setLoaded({ cursor, error });
      },
    );
    return () => {
      current = false;
    };
  }, [listTrips, cursor]);

  if (loaded === undefined || loaded.cursor !== cursor) {
    return <Loading />;
  }
  // Thrown while rendering, as an error boundary does not catch it otherwise.
  if ("error" in loaded) throw loaded.error;

  const { trips, nextCursor } = loaded.tripPage;
  return (
    <Layout>
      {trips.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>No trips yet</EmptyTitle>
            <EmptyDescription>
              Trips you plan will show up here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <TripList
          trips={trips}
          today={today}
          tripHref={(id) => `${path}/${encodeURIComponent(id)}`}
          nextPageHref={
            nextCursor === undefined
              ? undefined
              : `${path}?${new URLSearchParams({ [PAGE_PARAM]: nextCursor })}`
          }
        />
      )}
    </Layout>
  );
}
