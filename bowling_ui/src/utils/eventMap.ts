import type { Event, Location } from "@/services/apiClient";

export type EventCategory = "league" | "tournament";

export const EVENT_CATEGORIES: readonly EventCategory[] = [
  "league",
  "tournament",
];

/** A location that has been placed on the map. */
export type MappedLocation = Location & { latitude: number; longitude: number };

/** A bowling house marker: where it is and its events that pass the filters. */
export interface House {
  location: MappedLocation;
  events: Event[];
}

/** The visible map area, in decimal degrees. */
export interface MapBounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

/**
 * A start-date range as "YYYY-MM-DD" strings, both ends inclusive.
 * A null end leaves that side open.
 */
export interface DateRange {
  from: string | null;
  to: string | null;
}

export const ANY_DATE: DateRange = { from: null, to: null };

export function isDateRangeSet(range: DateRange): boolean {
  return range.from !== null || range.to !== null;
}

function isMapped(location: Location): location is MappedLocation {
  return location.latitude !== null && location.longitude !== null;
}

/** Events whose category is one of `categories`, keeping their order. */
export function filterByCategory(
  events: Event[],
  categories: ReadonlySet<EventCategory>,
): Event[] {
  return events.filter((event) =>
    categories.has(event.category.toLowerCase() as EventCategory),
  );
}

/**
 * Events whose start date falls within `range`, keeping their order.
 * Only the start date counts: a season-long league matches only if it
 * starts in the range. Once a range is set, undated events are dropped.
 */
export function filterByStartDate(events: Event[], range: DateRange): Event[] {
  if (!isDateRangeSet(range)) return events;
  // ISO dates compare correctly as strings.
  return events.filter(
    ({ start_date: start }) =>
      start !== null &&
      (range.from === null || start >= range.from) &&
      (range.to === null || start <= range.to),
  );
}

/**
 * One house per location that has coordinates, each with its events.
 * Locations the API couldn't geocode are left off the map.
 */
export function buildHouses(locations: Location[], events: Event[]): House[] {
  const eventsByLocation = new Map<number, Event[]>();
  for (const event of events) {
    if (event.location_id === null) continue;
    const list = eventsByLocation.get(event.location_id) ?? [];
    list.push(event);
    eventsByLocation.set(event.location_id, list);
  }
  return locations.filter(isMapped).map((location) => ({
    location,
    events: eventsByLocation.get(location.id) ?? [],
  }));
}

export function isInBounds(location: MappedLocation, bounds: MapBounds): boolean {
  return (
    location.latitude >= bounds.south &&
    location.latitude <= bounds.north &&
    location.longitude >= bounds.west &&
    location.longitude <= bounds.east
  );
}

/** Events held at the given houses, keeping the order of `events`. */
export function eventsAtHouses(events: Event[], houses: House[]): Event[] {
  const ids = new Set(houses.map((house) => house.location.id));
  return events.filter(
    (event) => event.location_id !== null && ids.has(event.location_id),
  );
}
