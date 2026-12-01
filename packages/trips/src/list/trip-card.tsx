import type { Trip } from "@waypoint/contracts/trip";
import { Badge } from "@waypoint/shadcn-ui/components/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@waypoint/shadcn-ui/components/card";
import Link from "next/link";
import { formatDateRange } from "../dates/date-range";
import { getTripStatus, type TripStatus } from "../status/trip-status";

const STATUS_BADGES = {
  upcoming: { label: "Upcoming", variant: "secondary" },
  ongoing: { label: "Ongoing", variant: "default" },
  past: { label: "Past", variant: "outline" },
} as const satisfies Record<
  TripStatus,
  { label: string; variant: "default" | "secondary" | "outline" }
>;

export type TripCardProps = {
  trip: Trip;
  /** Today's `YYYY-MM-DD` date, which sets the trip's status. */
  today: string;
  /** Where the card links to. */
  href: string;
};

/** A trip in a list: its name, dates, status, and destinations in order. */
export function TripCard({ trip, today, href }: TripCardProps) {
  const status = STATUS_BADGES[getTripStatus(trip, today)];

  return (
    // The link covers the whole card, and the card shows its focus.
    <Card className="relative has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
      <CardHeader>
        <CardTitle>
          <h2>
            <Link
              href={href}
              className="outline-none after:absolute after:inset-0"
            >
              {trip.name}
            </Link>
          </h2>
        </CardTitle>
        <CardDescription>{formatDateRange(trip)}</CardDescription>
        <CardAction>
          <Badge variant={status.variant}>{status.label}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ol aria-label="Destinations" className="line-clamp-2">
          {trip.destinations.map((destination, index) => (
            // A trip can return to a place, so an ID can repeat.
            // biome-ignore lint/suspicious/noArrayIndexKey: the order is fixed
            <li key={`${index}-${destination.id}`} className="inline">
              {index > 0 && <span aria-hidden="true"> → </span>}
              {destination.name}
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
