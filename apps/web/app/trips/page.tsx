import TripsPage from "@waypoint/trips/page";
import type { Metadata } from "next";
import { connection } from "next/server";
import { today } from "@/server/today";
import { listTrips } from "./actions";

export const metadata: Metadata = { title: "Trips" };

export default async function Page() {
  // Rendered for each request, so that today's date is not the one at build.
  await connection();
  return <TripsPage listTrips={listTrips} today={today()} path="/trips" />;
}
