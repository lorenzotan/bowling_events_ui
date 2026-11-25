import { describe, expect, test } from "vitest";
import {
  buildHouses,
  eventsAtHouses,
  filterByCategory,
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
  test("keeps matching categories, ignoring case", () => {
    const events = [league, tournament];

    expect(filterByCategory(events, new Set(["tournament"]))).toEqual([tournament]);
    expect(filterByCategory(events, new Set(["league", "tournament"]))).toEqual(events);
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
