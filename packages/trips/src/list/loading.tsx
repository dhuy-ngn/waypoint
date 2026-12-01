import { Skeleton } from "@waypoint/shadcn-ui/components/skeleton";
import { TripsPageLayout } from "./layout";

const LOADING_CARD_KEYS = ["first", "second", "third"];

/**
 * Shown while `TripsPage` loads. The default export, so that a `loading.tsx`
 * route file can re-export it as it is.
 */
export default function TripsPageLoading() {
  return (
    <TripsPageLayout>
      <p role="status" className="sr-only">
        Loading trips
      </p>
      <div
        aria-hidden="true"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {LOADING_CARD_KEYS.map((key) => (
          <Skeleton key={key} className="h-36 rounded-xl" />
        ))}
      </div>
    </TripsPageLayout>
  );
}
