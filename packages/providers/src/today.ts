import { todayIn } from "@waypoint/utils/dates";

// The people who use the app are in Vietnam. A setting for each person can
// replace this later.
const DEFAULT_TIME_ZONE = "Asia/Ho_Chi_Minh";

/** Today's `YYYY-MM-DD` date for the app's people. Server only, for `Temporal`. */
export function today(): string {
  return todayIn(DEFAULT_TIME_ZONE);
}
