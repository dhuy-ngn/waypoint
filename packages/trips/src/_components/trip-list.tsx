import type { Trip } from "@waypoint/contracts/trip";
import { buttonVariants } from "@waypoint/shadcn-ui/components/button";
import Link from "next/link";
import { tripPath } from "../_lib/paths";
import { TripCard } from "./trip-card";

export type TripListProps = {
  /** At least one trip. Showing that there are none is up to the page. */
  trips: readonly Trip[];
  /** The next page of trips, if there is one. */
  nextPageHref?: string;
};

/** A page of trips, with a link to the next page. */
export function TripList({ trips, nextPageHref }: TripListProps) {
  return (
    <div className="flex flex-col gap-6">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {trips.map((trip) => (
          <li key={trip.id}>
            <TripCard trip={trip} href={tripPath(trip.id)} />
          </li>
        ))}
      </ul>
      {nextPageHref !== undefined && (
        <nav aria-label="Trip pages" className="flex justify-center">
          <Link
            href={nextPageHref}
            className={buttonVariants({ variant: "outline" })}
          >
            Next page
          </Link>
        </nav>
      )}
    </div>
  );
}
