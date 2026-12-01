import { ApiError } from "@waypoint/contracts/errors";
import type { TripPage, TripRepository } from "@waypoint/contracts/trip";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@waypoint/shadcn-ui/components/empty";
import { TripsPageLayout } from "./layout";
import { TripList } from "./trip-list";

// The query key for the page to show. Its value is the API's cursor.
const PAGE_PARAM = "page";

export type TripsPageProps = {
  /** Where the trips come from, on the server. */
  trips: Pick<TripRepository, "listTrips">;
  /** The query of the page's URL, as Next.js gives it. */
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  /** Today's `YYYY-MM-DD` date, which sets each trip's status. */
  today: string;
  /** The path of this page, such as `/trips`. */
  path: string;
  /** Where a trip's card links to. */
  tripHref: (id: string) => string;
};

// A link to a later page can go stale, or be edited. The first page is shown
// instead, as there is nothing to try again.
async function listPage(
  trips: TripsPageProps["trips"],
  cursor: string | undefined,
): Promise<TripPage> {
  if (cursor === undefined) return trips.listTrips({});
  try {
    return await trips.listTrips({ cursor });
  } catch (error) {
    if (error instanceof ApiError && error.code === "INVALID_INPUT") {
      return trips.listTrips({});
    }
    throw error;
  }
}

/**
 * The trips that are not archived, a page at a time. An error other than a bad
 * page in the URL is thrown, for the app's error boundary to show. Server only.
 */
export default async function TripsPage({
  trips,
  searchParams,
  today,
  path,
  tripHref,
}: TripsPageProps) {
  const page = (await searchParams)[PAGE_PARAM];
  const { trips: shown, nextCursor } = await listPage(
    trips,
    typeof page === "string" ? page : undefined,
  );

  return (
    <TripsPageLayout>
      {shown.length === 0 ? (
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
          trips={shown}
          today={today}
          tripHref={tripHref}
          nextPageHref={
            nextCursor === undefined
              ? undefined
              : `${path}?${new URLSearchParams({ [PAGE_PARAM]: nextCursor })}`
          }
        />
      )}
    </TripsPageLayout>
  );
}
