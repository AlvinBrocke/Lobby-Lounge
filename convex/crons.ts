import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Backs the "Curated weekly" promise on the landing page: every Monday, pull
// fresh Jamendo tracks into each curated playlist. syncPlaylist dedupes by track name,
// so re-running is safe.
crons.weekly(
  "refresh jamendo catalogue",
  { dayOfWeek: "monday", hourUTC: 4, minuteUTC: 0 },
  internal.jamendo.syncAllCurated,
  { limit: 50 },
);

// Four hours after the sync: look up ISRCs, then UPCs, for tracks not checked yet (cheap when none are).
crons.weekly("backfill track codes", { dayOfWeek: "monday", hourUTC: 8, minuteUTC: 0 }, internal.codeLookup.backfillIsrcs, {});

export default crons;
