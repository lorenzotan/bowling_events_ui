import { describe, expect, test } from "vitest";
import {
  buildHouses,
  eventsAtHouses,
  filterByCategory,
  filterByStartDate,
  isInBounds,
  type MappedLocation,
} from "@/utils/eventMap";
import { makeEvent, makeLocation } from "../fixtures/events";

const CAL_BOWL = makeLocation();
const WESTMINSTER = makeLocation({
  id: 2,
  name: "Westminster Lanes",
  latitude: 33.75,
  longitude: -117.99,
});
const UNMAPPED = makeLocation({ id: 3, name: "Nowhere", latitude: null, longitude: null });

const league = makeEvent({ id: 1, location_id: 1 });
const tournament = makeEvent({ id: 2, category: "Tournament", location_id: 2 });
const elsewhere = makeEvent({ id: 3, location_id: 3 });

describe("filterByCategory", () => {
  test("keeps the chosen kind, ignoring case", () => {
    const events = [league, tournament];

    expect(filterByCategory(events, "tournament")).toEqual([tournament]);
    expect(filterByCategory(events, "league")).toEqual([league]);
    expect(filterByCategory(events, "all")).toEqual(events);
  });
});

describe("filterByStartDate", () => {
  const october = makeEvent({ id: 1, start_date: "2026-10-06" });
  const november = makeEvent({ id: 2, start_date: "2026-11-14" });
  const undated = makeEvent({ id: 3, start_date: null });
  const all = [october, november, undated];

  test("keeps every event when no range is set", () => {
    expect(filterByStartDate(all, { from: null, to: null })).toEqual(all);
  });

  test("includes events starting on either end of the range", () => {
    const range = { from: "2026-10-06", to: "2026-11-14" };
    expect(filterByStartDate(all, range)).toEqual([october, november]);
  });

  test("leaves an open end unbounded", () => {
    expect(filterByStartDate(all, { from: "2026-11-01", to: null })).toEqual([november]);
    expect(filterByStartDate(all, { from: null, to: "2026-11-01" })).toEqual([october]);
  });

  test("matches a season-long league only by its start date", () => {
    // The fixture league runs 2026-10-06 to 2027-03-30.
    const range = { from: "2026-12-01", to: "2026-12-31" };
    expect(filterByStartDate([makeEvent()], range)).toEqual([]);
  });
});

describe("buildHouses", () => {
  test("groups events by house and leaves unmapped locations off", () => {
    const houses = buildHouses([CAL_BOWL, WESTMINSTER, UNMAPPED], [league, tournament, elsewhere]);

    expect(houses.map((h) => h.location.name)).toEqual(["Cal Bowl", "Westminster Lanes"]);
    expect(houses[0].events).toEqual([league]);
  });

  test("keeps houses with no events so they show as dots", () => {
    const houses = buildHouses([CAL_BOWL, WESTMINSTER], [league]);

    expect(houses[1].events).toEqual([]);
  });
});

describe("isInBounds", () => {
  const bounds = { south: 33.8, west: -118.2, north: 33.9, east: -118.1 };

  test("includes locations inside the area", () => {
    expect(isInBounds(CAL_BOWL as MappedLocation, bounds)).toBe(true);
  });

  test("excludes locations outside it", () => {
    expect(isInBounds(WESTMINSTER as MappedLocation, bounds)).toBe(false);
  });
});

describe("eventsAtHouses", () => {
  test("keeps the original event order", () => {
    const later = makeEvent({ id: 4, location_id: 1 });
    const houses = buildHouses([CAL_BOWL, WESTMINSTER], []);

    expect(eventsAtHouses([later, tournament, league], houses)).toEqual([later, tournament, league]);
    expect(eventsAtHouses([later, tournament, league], houses.slice(1))).toEqual([tournament]);
  });
});
