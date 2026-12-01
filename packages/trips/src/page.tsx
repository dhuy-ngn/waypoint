import type { Metadata } from "next";
import { PagedTripList } from "./_components/paged-trip-list";

export const metadata: Metadata = { title: "Trips" };

/** The trips that are not archived, a page at a time. */
export default function Page() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Trips</h1>
      <PagedTripList />
    </>
  );
}
