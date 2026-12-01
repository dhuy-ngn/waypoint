import { Skeleton } from "@waypoint/shadcn-ui/components/skeleton";

const SKELETON_CARD_KEYS = ["first", "second", "third"];

/** Stands in for the trip list while it loads. */
export function TripListSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading trips
      </p>
      <div
        aria-hidden="true"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {SKELETON_CARD_KEYS.map((key) => (
          <Skeleton key={key} className="h-36 rounded-xl" />
        ))}
      </div>
    </>
  );
}
