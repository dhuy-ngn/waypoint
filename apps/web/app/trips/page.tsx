import TripsPage, { type TripsPageProps } from "@waypoint/trips/list/page";
import type { Metadata } from "next";
import { getProviders } from "@/server/providers";
import { today } from "@/server/today";

export const metadata: Metadata = { title: "Trips" };

export default function Page({
  searchParams,
}: Pick<TripsPageProps, "searchParams">) {
  return (
    <TripsPage
      trips={getProviders().trips}
      searchParams={searchParams}
      today={today()}
      path="/trips"
      tripHref={(id) => `/trips/${id}`}
    />
  );
}
