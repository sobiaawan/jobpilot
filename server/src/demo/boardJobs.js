import { adatum } from "./jobs/adatum.js";
import { adventureWorks } from "./jobs/adventureWorks.js";
import { blueYonder } from "./jobs/blueYonder.js";
import { consolidatedMessenger } from "./jobs/consolidatedMessenger.js";
import { fabrikam } from "./jobs/fabrikam.js";
import { litware } from "./jobs/litware.js";
import { lucernePublishing } from "./jobs/lucernePublishing.js";
import { proseware } from "./jobs/proseware.js";
import { treyResearch } from "./jobs/treyResearch.js";
import { vanArsdel } from "./jobs/vanArsdel.js";
import { wingtipToys } from "./jobs/wingtipToys.js";
import { woodgroveBank } from "./jobs/woodgroveBank.js";

// The made-up jobs on the board of every new demo. The days count back from today, so a demo
// always looks fresh.
export const boardJobs = [
  { job: fabrikam, status: "SAVED", checkedDaysAgo: 1 },
  { job: litware, status: "SAVED", checkedDaysAgo: 2 },
  { job: wingtipToys, status: "SAVED", checkedDaysAgo: 4 },
  {
    job: consolidatedMessenger,
    status: "SAVED",
    checkedDaysAgo: 5,
    notes: "I would learn Docker here. First finish the course I started.",
  },
  { job: adatum, status: "APPLIED", checkedDaysAgo: 7, appliedDaysAgo: 6 },
  { job: proseware, status: "APPLIED", checkedDaysAgo: 9, appliedDaysAgo: 9 },
  { job: treyResearch, status: "APPLIED", checkedDaysAgo: 12, appliedDaysAgo: 11 },
  {
    job: woodgroveBank,
    status: "INTERVIEW",
    checkedDaysAgo: 16,
    appliedDaysAgo: 15,
    notes: "Video call with the team lead next week.\nShow the Course finder, and explain how I tested it with a screen reader.",
  },
  {
    job: lucernePublishing,
    status: "INTERVIEW",
    checkedDaysAgo: 19,
    appliedDaysAgo: 18,
    notes: "Second interview, this time in the office. Bring an idea for a page about a children's book.",
  },
  {
    job: adventureWorks,
    status: "OFFER",
    checkedDaysAgo: 27,
    appliedDaysAgo: 26,
    notes: "They want me! Ask about working from home before I say yes.",
  },
  {
    job: vanArsdel,
    status: "REJECTED",
    checkedDaysAgo: 24,
    appliedDaysAgo: 23,
    notes: "They wanted more experience with Java. Friendly answer: I can try again in a year.",
  },
  { job: blueYonder, status: "REJECTED", checkedDaysAgo: 30, appliedDaysAgo: 30 },
];
