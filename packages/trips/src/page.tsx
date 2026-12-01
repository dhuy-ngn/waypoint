import { today } from "@waypoint/providers/today";
import type { Metadata } from "next";
import { connection } from "next/server";
import { PagedTripList } from "./_components/paged-trip-list";

export const metadata: Metadata = { title: "Trips" };

/** The trips that are not archived, a page at a time. */
export default async function Page() {
  // Rendered for each request, so that today's date is not the one at build.
  await connection();

  return (
    <>
      <h1 className="text-2xl font-semibold">Trips</h1>
      <PagedTripList today={today()} />
    </>
  );
}
