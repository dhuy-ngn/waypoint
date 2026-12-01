import { TripListSkeleton } from "./_components/trip-list-skeleton";

/** Shown while the trips page loads. */
export default function Loading() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Trips</h1>
      <TripListSkeleton />
    </>
  );
}
