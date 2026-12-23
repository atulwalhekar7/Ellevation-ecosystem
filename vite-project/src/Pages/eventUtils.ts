// src/Pages/eventUtils.ts
// Central helper for the cross-promotion carousel.
// Reads the ONE shared EVENTS array and returns the right events for each page.

import { EVENTS, type EventItem } from "./EventsData";

/* ───────────────────────── Types ───────────────────────── */

// `status` is optional. If an event has no status it is treated as "published".
// To use it, add   status?: "published" | "draft" | "cancelled" | "completed";
// to the EventItem type in EventsData.ts (this file works either way).
export type EventStatus = "published" | "draft" | "cancelled" | "completed";
export type PromoEvent = EventItem & { status?: EventStatus };

export type Pathway = "hub" | "ms" | "joint";

/**
 * Where the carousel is placed:
 *  main       → Main Ellevation landing   (both pathways, chronological)
 *  hub        → Ellevation Hub landing    (Hub + joint first, then Ms)
 *  ms         → Ms Ellevation landing     (Ms + joint first, then Hub)
 *  hubEvents  → Hub Events page           (Ms-only events, not already on the page)
 *  msEvents   → Ms Events page            (Hub-only events, not already on the page)
 *  detail     → Event detail page         (everything except the current event)
 */
export type PromoContext =
  | "main"
  | "hub"
  | "ms"
  | "hubEvents"
  | "msEvents"
  | "detail";

export type PromoOptions = {
  context: PromoContext;
  /** Current event id (detail pages) – this event is never promoted. */
  excludeId?: string;
  /** Any other ids to hide (for example events already listed on the page). */
  excludeIds?: string[];
  /** Max number of cards to return. */
  limit?: number;
  /** Override the event list (useful for testing). Defaults to EVENTS. */
  events?: PromoEvent[];
  /** Override "today" (useful for testing). */
  now?: Date;
};

/* ───────────────────────── Date parsing ───────────────────────── */

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

export type ParsedDates = { start: Date; end: Date };

/**
 * Turns the date text in EventsData.ts into real dates.
 * Handles:
 *   "Fri 15 Jan 2027"
 *   "Fri 28 – Sat 29 May 2027"      (range, same month)
 *   "Fri 30 Jul – Sat 1 Aug 2027"   (range, across months)
 * Returns null if the text cannot be understood.
 */
export function parseEventDates(text: string): ParsedDates | null {
  const m = text.match(
    /(\d{1,2})(?:\s+([A-Za-z]{3,9}))?(?:\s*[–—-]\s*(?:[A-Za-z]{3,9}\s+)?(\d{1,2}))?\s+([A-Za-z]{3,9})\s+(\d{4})/
  );
  if (!m) return null;

  const startDay = Number(m[1]);
  const endDay = m[3] ? Number(m[3]) : startDay;
  const endMonthKey = m[4].slice(0, 3).toLowerCase();
  const startMonthKey = (m[2] ?? m[4]).slice(0, 3).toLowerCase();
  const year = Number(m[5]);

  const startMonth = MONTHS[startMonthKey];
  const endMonth = MONTHS[endMonthKey];
  if (startMonth === undefined || endMonth === undefined) return null;

  return {
    start: new Date(year, startMonth, startDay, 0, 0, 0),
    // An event is "upcoming" until the end of its last day.
    end: new Date(year, endMonth, endDay, 23, 59, 59),
  };
}

/** Card date label, for example "15 JAN 2027" or "28–29 MAY 2027". */
export function formatDateLabel(text: string): string {
  const parsed = parseEventDates(text);
  if (!parsed) return text;

  const { start, end } = parsed;
  const mon = (d: Date) =>
    d.toLocaleString("en-AU", { month: "short" }).toUpperCase().replace(".", "");

  if (start.toDateString() === end.toDateString()) {
    return `${start.getDate()} ${mon(start)} ${start.getFullYear()}`;
  }
  if (start.getMonth() === end.getMonth()) {
    return `${start.getDate()}–${end.getDate()} ${mon(end)} ${end.getFullYear()}`;
  }
  return `${start.getDate()} ${mon(start)} – ${end.getDate()} ${mon(end)} ${end.getFullYear()}`;
}

/* ───────────────────────── Pathway ───────────────────────── */

/** Works out the pathway from the brand text, for example "Ellevation Hub & Ms. Ellevation" → joint. */
export function getPathway(brand: string): Pathway {
  const hasHub = /ellevation-hub/i.test(brand);
  const hasMs = /\bms\.?\s*ellevation/i.test(brand);
  if (hasHub && hasMs) return "joint";
  if (hasMs) return "ms";
  if (hasHub) return "hub";
  return "joint"; // unknown brand → treat as shared so it is never hidden by mistake
}

/* ───────────────────────── Main function ───────────────────────── */

type Prepared = { event: PromoEvent; pathway: Pathway; start: number; end: number };

export function getPromoEvents(options: PromoOptions): PromoEvent[] {
  const {
    context,
    excludeId,
    excludeIds = [],
    limit,
    events = EVENTS as PromoEvent[],
    now = new Date(),
  } = options;

  const hidden = new Set<string>(excludeIds);
  if (excludeId) hidden.add(excludeId);

  // 1) Published + upcoming only, no duplicates, current event removed.
  const seen = new Set<string>();
  const eligible: Prepared[] = [];

  for (const event of events) {
    if (seen.has(event.id) || hidden.has(event.id)) continue;
    if (event.status && event.status !== "published") continue; // draft / cancelled / completed

    const dates = parseEventDates(event.date);
    if (!dates) continue; // cannot place it in time → do not promote
    if (dates.end.getTime() < now.getTime()) continue; // already finished

    seen.add(event.id);
    eligible.push({
      event,
      pathway: getPathway(event.brand),
      start: dates.start.getTime(),
      end: dates.end.getTime(),
    });
  }

  // 2) Sort by upcoming date.
  const byDate = (a: Prepared, b: Prepared) =>
    a.start - b.start || a.event.title.localeCompare(b.event.title);
  eligible.sort(byDate);

  // 3) Apply the rules for the page.
  let result: Prepared[];

  switch (context) {
    case "hub": {
      const first = eligible.filter((p) => p.pathway !== "ms");
      const rest = eligible.filter((p) => p.pathway === "ms");
      result = [...first, ...rest];
      break;
    }
    case "ms": {
      const first = eligible.filter((p) => p.pathway !== "hub");
      const rest = eligible.filter((p) => p.pathway === "hub");
      result = [...first, ...rest];
      break;
    }
    case "hubEvents":
      // Hub page already lists Hub + joint events → show Ms-only events.
      result = eligible.filter((p) => p.pathway === "ms");
      break;
    case "msEvents":
      // Ms page already lists Ms + joint events → show Hub-only events.
      result = eligible.filter((p) => p.pathway === "hub");
      break;
    case "main":
    case "detail":
    default:
      result = eligible;
  }

  const events_ = result.map((p) => p.event);
  return typeof limit === "number" ? events_.slice(0, limit) : events_;
}