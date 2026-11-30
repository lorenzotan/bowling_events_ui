import type { Event } from "@/services/apiClient";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const NOON = 12;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const WEEKDAY_ABBR_LENGTH = 3;

export type EventKind = "league" | "tournament";

/** The large block on the left of a card: a calendar date, or "Every Tue". */
export interface CardBadge {
  top: string;
  main: string;
  bottom: string;
}

/** Display-ready values for one event card. */
export interface EventCardView {
  id: number;
  kind: EventKind;
  name: string;
  badge: CardBadge;
  time: string;
  place: string;
  season: string;
}

/** Parse a "YYYY-MM-DD" date as a local calendar date, not UTC midnight. */
function parseIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

/** "18:30:00" -> "6:30 PM" */
export function formatTime(isoTime: string): string {
  const [hours, minutes] = isoTime.split(":").map(Number);
  const hour12 = hours % NOON || NOON;
  const meridiem = hours >= NOON ? "PM" : "AM";
  return `${hour12}:${pad(minutes)} ${meridiem}`;
}

/** Date -> "Oct 6" */
function formatShortDate(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

/** Number of calendar days an event spans, counting both ends. */
function spanInDays(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / MS_PER_DAY) + 1;
}

function toKind(category: string): EventKind {
  return category.toLowerCase() === "league" ? "league" : "tournament";
}

function leagueBadge(event: Event, start: Date | null): CardBadge {
  const weekday = event.game_day
    ? event.game_day.slice(0, WEEKDAY_ABBR_LENGTH)
    : start
      ? WEEKDAYS[start.getDay()]
      : "TBA";
  return { top: "Every", main: weekday, bottom: "" };
}

function dateBadge(start: Date | null): CardBadge {
  if (!start) return { top: "", main: "TBA", bottom: "" };
  return {
    top: WEEKDAYS[start.getDay()],
    main: start.getDate().toString(),
    bottom: MONTHS[start.getMonth()],
  };
}

/** "Oct 6 to Mar 30" for a league season; "" when it has no start date. */
function leagueSeason(start: Date | null, end: Date | null): string {
  if (!start) return "";
  if (!end) return `Starts ${formatShortDate(start)}`;
  return `${formatShortDate(start)} to ${formatShortDate(end)}`;
}

/** "10:00 AM", plus " · 2 days" for a tournament spanning several days. */
function tournamentTime(
  time: string,
  start: Date | null,
  end: Date | null,
): string {
  const days = start && end ? spanInDays(start, end) : 1;
  if (days <= 1) return time;
  const span = `${days} days`;
  return time ? `${time} · ${span}` : span;
}

export function toEventCardView(event: Event): EventCardView {
  const kind = toKind(event.category);
  const start = event.start_date ? parseIsoDate(event.start_date) : null;
  const end = event.end_date ? parseIsoDate(event.end_date) : null;
  const time = event.game_time ? formatTime(event.game_time) : "";
  const location = event.location;
  const isLeague = kind === "league";

  return {
    id: event.id,
    kind,
    name: event.name,
    badge: isLeague ? leagueBadge(event, start) : dateBadge(start),
    time: isLeague ? time : tournamentTime(time, start, end),
    place: location ? `${location.name}, ${location.city}` : "Location TBA",
    season: isLeague ? leagueSeason(start, end) : "",
  };
}

/** Today's date for the page header, e.g. "Monday, November 30". */
export function formatToday(today: Date = new Date()): string {
  return today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}
