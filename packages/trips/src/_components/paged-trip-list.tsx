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
import { PAGE_PARAM, tripListPath } from "../_lib/paths";
import { listTrips } from "../actions";
import { TripList } from "./trip-list";
import { TripListSkeleton } from "./trip-list-skeleton";

// What the last call gave, for the cursor that it was for.
type Loaded = { cursor: string | undefined } & (
  | { tripPage: TripPage }
  | { error: unknown }
);

/**
 * The page of trips that the URL's `page` key names, loaded through a Server
 * Action, and again when that key changes. An error is thrown, for the app's
 * error boundary to show.
 */
export function PagedTripList({ today }: { today: string }) {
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
  }, [cursor]);

  if (loaded === undefined || loaded.cursor !== cursor) {
    return <TripListSkeleton />;
  }
  // Thrown while rendering, as an error boundary does not catch it otherwise.
  if ("error" in loaded) throw loaded.error;

  const { trips, nextCursor } = loaded.tripPage;
  if (trips.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>No trips yet</EmptyTitle>
          <EmptyDescription>Trips you plan will show up here.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <TripList
      trips={trips}
      today={today}
      nextPageHref={
        nextCursor === undefined ? undefined : tripListPath(nextCursor)
      }
    />
  );
}
