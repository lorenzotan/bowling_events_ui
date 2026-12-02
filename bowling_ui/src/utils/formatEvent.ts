import type { Event, Location } from "@/services/apiClient";
import type { DateRange } from "@/utils/eventMap";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const WEEKDAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday",
  "Thursday", "Friday", "Saturday",
];
const WEEKDAY_ABBR_LENGTH = 3;
const NOON = 12;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const TWO_DAYS = 2;

export type EventKind = "league" | "tournament";

/** The color-coded calendar block on the left of a card. */
export interface CardBadge {
  weekday: string;
  day: string;
  month: string;
}

/** Display-ready values for one event card. */
export interface EventCardView {
  id: number;
  kind: EventKind;
  name: string;
  badge: CardBadge;
  when: string;
  place: string;
  /** ISO start date, kept for sorting; null sorts last. */
  start_date: string | null;
}

/** Parse a "YYYY-MM-DD" date as a local calendar date, not UTC midnight. */
function parseIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function shortWeekday(date: Date): string {
  return WEEKDAYS[date.getDay()].slice(0, WEEKDAY_ABBR_LENGTH);
}

/** "Dec 1" */
function shortDate(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

/** "18:30:00" -> "6:30 PM" */
export function formatTime(isoTime: string): string {
  const [hours, minutes] = isoTime.split(":").map(Number);
  const hour12 = hours % NOON || NOON;
  const meridiem = hours >= NOON ? "PM" : "AM";
  return `${hour12}:${pad(minutes)} ${meridiem}`;
}

/** Number of calendar days an event spans, counting both ends. */
function spanInDays(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / MS_PER_DAY) + 1;
}

function toKind(category: string): EventKind {
  return category.toLowerCase() === "league" ? "league" : "tournament";
}

function dateBadge(start: Date | null): CardBadge {
  if (!start) return { weekday: "", day: "TBA", month: "" };
  return {
    weekday: shortWeekday(start),
    day: start.getDate().toString(),
    month: MONTHS[start.getMonth()],
  };
}

/** "Tuesdays" for a weekly league, from game_day or else the start date. */
function leagueDays(event: Event, start: Date | null): string {
  const day = event.game_day ?? (start ? WEEKDAYS[start.getDay()] : "");
  return day ? `${day}s` : "Weekly";
}

/** "Saturday", "Sat and Sun", or "Fri to Sun" for a tournament. */
function tournamentDays(start: Date | null, end: Date | null): string {
  if (!start) return "";
  const days = end ? spanInDays(start, end) : 1;
  if (!end || days <= 1) return WEEKDAYS[start.getDay()];
  const joiner = days === TWO_DAYS ? "and" : "to";
  return `${shortWeekday(start)} ${joiner} ${shortWeekday(end)}`;
}

/** Join the day phrase and time: "Tuesdays at 6:30 PM". */
function joinWhen(days: string, time: string): string {
  if (days && time) return `${days} at ${time}`;
  return days || time;
}

export function toEventCardView(event: Event): EventCardView {
  const kind = toKind(event.category);
  const start = event.start_date ? parseIsoDate(event.start_date) : null;
  const end = event.end_date ? parseIsoDate(event.end_date) : null;
  const time = event.game_time ? formatTime(event.game_time) : "";
  const days =
    kind === "league" ? leagueDays(event, start) : tournamentDays(start, end);
  const location = event.location;

  return {
    id: event.id,
    kind,
    name: event.name,
    badge: dateBadge(start),
    when: joinWhen(days, time),
    place: location ? `${location.name}, ${location.city}` : "Location TBA",
    start_date: event.start_date,
  };
}

/** Display-ready values for one event's details view. */
export interface EventDetailView {
  id: number;
  kind: EventKind;
  name: string;
  /** "Vegas league", or just "League" without a subcategory. */
  label: string;
  when: string;
  /** "Season" for a league, "Dates" for a tournament. */
  datesLabel: string;
  dates: string;
  description: string;
  imageUrl: string | null;
  houseName: string;
  houseAddress: string;
  registrationUrl: string | null;
  directionsUrl: string | null;
}

/** "Oct 6, 2026" */
function longDate(date: Date): string {
  return `${shortDate(date)}, ${date.getFullYear()}`;
}

/** "Oct 6, 2026 to Mar 30, 2027", "Starts Oct 6, 2026", or "". */
function formatDates(start: Date | null, end: Date | null): string {
  if (start && end && spanInDays(start, end) > 1) {
    return `${longDate(start)} to ${longDate(end)}`;
  }
  if (start) return end ? longDate(start) : `Starts ${longDate(start)}`;
  return end ? `Until ${longDate(end)}` : "";
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function kindLabel(kind: EventKind, subcategory: string | null): string {
  const sub = subcategory?.trim().toLowerCase();
  if (!sub || sub === kind) return capitalize(kind);
  return `${capitalize(sub)} ${kind}`;
}

const WEB_PROTOCOLS = new Set(["http:", "https:"]);

/**
 * The URL if it's a web link, else null. Links come from scraped sites
 * and an open API, so a "javascript:" href must never reach the page.
 */
export function webUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    return WEB_PROTOCOLS.has(new URL(value).protocol) ? value : null;
  } catch {
    return null;
  }
}

/** An Apple Maps link: opens Maps on iOS, maps.apple.com elsewhere. */
function directionsUrl(location: Location): string {
  const { name, address, city, state, zip } = location;
  const destination = `${name}, ${address}, ${city}, ${state} ${zip}`;
  return `https://maps.apple.com/?daddr=${encodeURIComponent(destination)}`;
}

export function toEventDetailView(event: Event): EventDetailView {
  const card = toEventCardView(event);
  const start = event.start_date ? parseIsoDate(event.start_date) : null;
  const end = event.end_date ? parseIsoDate(event.end_date) : null;
  const location = event.location;

  return {
    id: event.id,
    kind: card.kind,
    name: event.name,
    label: kindLabel(card.kind, event.subcategory),
    when: card.when,
    datesLabel: card.kind === "league" ? "Season" : "Dates",
    dates: formatDates(start, end),
    description: event.description?.trim() ?? "",
    imageUrl: webUrl(event.image_url),
    houseName: location?.name ?? "Location TBA",
    houseAddress: location
      ? `${location.address}, ${location.city}, ${location.state} ${location.zip}`
      : "",
    registrationUrl: webUrl(event.registration_url),
    directionsUrl: location ? directionsUrl(location) : null,
  };
}

/** Order cards by start date, earliest first; undated cards go last. */
export function byStartDate(a: EventCardView, b: EventCardView): number {
  if (a.start_date === b.start_date) return 0;
  if (a.start_date === null) return 1;
  if (b.start_date === null) return -1;
  return a.start_date < b.start_date ? -1 : 1;
}

/** Today's date for the page header, e.g. "Monday, November 30". */
export function formatToday(today: Date = new Date()): string {
  return today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

/** "Dec 1 to Dec 31", "From Dec 1", "Until Dec 31", or "Any date". */
export function formatDateRange(range: DateRange): string {
  const from = range.from ? shortDate(parseIsoDate(range.from)) : "";
  const to = range.to ? shortDate(parseIsoDate(range.to)) : "";
  if (from && to) return `${from} to ${to}`;
  if (from) return `From ${from}`;
  if (to) return `Until ${to}`;
  return "Any date";
}
