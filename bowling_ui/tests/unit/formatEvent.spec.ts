import { describe, expect, test } from "vitest";
import {
  byStartDate,
  formatDateRange,
  formatTime,
  formatToday,
  toEventCardView,
  toEventDetailView,
  webUrl,
} from "@/utils/formatEvent";
import { makeEvent } from "../fixtures/events";

const tournament = (overrides = {}) =>
  makeEvent({
    id: 2,
    name: "Southland Scratch Open",
    category: "tournament",
    start_date: "2026-10-10",
    end_date: "2026-10-10",
    game_day: "Saturday",
    game_time: "10:00:00",
    ...overrides,
  });

describe("toEventCardView", () => {
  test("shows a league's first night and its weekly time", () => {
    expect(toEventCardView(makeEvent())).toEqual({
      id: 1,
      kind: "league",
      name: "Fall Classic Mixed League",
      badge: { weekday: "Tue", day: "6", month: "Oct" },
      when: "Tuesdays at 6:30 PM",
      place: "Cal Bowl, Lakewood",
      start_date: "2026-10-06",
    });
  });

  test("shows a one-day tournament's weekday and time", () => {
    expect(toEventCardView(tournament())).toMatchObject({
      kind: "tournament",
      badge: { weekday: "Sat", day: "10", month: "Oct" },
      when: "Saturday at 10:00 AM",
    });
  });

  test.each([
    ["2026-10-24", "2026-10-25", "Sat and Sun at 10:00 AM"],
    ["2026-10-23", "2026-10-25", "Fri to Sun at 10:00 AM"],
  ])("describes a tournament from %s to %s", (start, end, expected) => {
    const card = toEventCardView(
      tournament({ start_date: start, end_date: end }),
    );

    expect(card.when).toBe(expected);
  });

  test("reads start_date as a local calendar date", () => {
    const card = toEventCardView(tournament({ start_date: "2026-11-01" }));

    expect(card.badge).toEqual({ weekday: "Sun", day: "1", month: "Nov" });
  });

  test("uses the start date's weekday when a league has no game_day", () => {
    const card = toEventCardView(makeEvent({ game_day: null }));

    expect(card.when).toBe("Tuesdays at 6:30 PM");
  });

  test("treats the category case-insensitively", () => {
    expect(toEventCardView(makeEvent({ category: "League" })).kind).toBe(
      "league",
    );
  });

  test("falls back when date, time and location are missing", () => {
    const card = toEventCardView(
      tournament({
        start_date: null,
        end_date: null,
        game_time: null,
        location: null,
      }),
    );

    expect(card.badge).toEqual({ weekday: "", day: "TBA", month: "" });
    expect(card.when).toBe("");
    expect(card.place).toBe("Location TBA");
  });
});

describe("toEventDetailView", () => {
  test("describes a league with its season, house and links", () => {
    const detail = toEventDetailView(
      makeEvent({
        subcategory: "vegas",
        description: " Ends with a trip to Las Vegas. ",
        image_url: "https://example.com/league.jpg",
        registration_url: "https://forms.example.com/join",
      }),
    );

    expect(detail).toEqual({
      id: 1,
      kind: "league",
      name: "Fall Classic Mixed League",
      label: "Vegas league",
      when: "Tuesdays at 6:30 PM",
      datesLabel: "Season",
      dates: "Oct 6, 2026 to Mar 30, 2027",
      description: "Ends with a trip to Las Vegas.",
      imageUrl: "https://example.com/league.jpg",
      houseName: "Cal Bowl",
      houseAddress: "2500 E Carson St, Lakewood, CA 90712",
      registrationUrl: "https://forms.example.com/join",
      directionsUrl:
        "https://maps.apple.com/?daddr=Cal%20Bowl%2C%202500%20E%20Carson%20St%2C%20Lakewood%2C%20CA%2090712",
    });
  });

  test.each([
    [null, "League"],
    ["league", "League"],
    ["Senior", "Senior league"],
  ])("labels subcategory %s as %s", (subcategory, label) => {
    expect(toEventDetailView(makeEvent({ subcategory })).label).toBe(label);
  });

  test.each([
    ["2026-10-10", "2026-10-10", "Oct 10, 2026"],
    ["2026-10-10", null, "Starts Oct 10, 2026"],
    [null, "2026-10-11", "Until Oct 11, 2026"],
    [null, null, ""],
  ])("shows dates from %s to %s as %j", (start, end, dates) => {
    const detail = toEventDetailView(
      tournament({ start_date: start, end_date: end }),
    );

    expect(detail.datesLabel).toBe("Dates");
    expect(detail.dates).toBe(dates);
  });

  test("falls back when the location and links are missing", () => {
    const detail = toEventDetailView(makeEvent({ location: null }));

    expect(detail.houseName).toBe("Location TBA");
    expect(detail.houseAddress).toBe("");
    expect(detail.directionsUrl).toBeNull();
    expect(detail.registrationUrl).toBeNull();
    expect(detail.description).toBe("");
  });
});

describe("webUrl", () => {
  test.each([
    ["https://forms.example.com/join", "https://forms.example.com/join"],
    ["http://example.com/a.jpg", "http://example.com/a.jpg"],
    ["javascript:alert(1)", null],
    [" JavaScript:alert(1)", null],
    ["data:text/html,<script>alert(1)</script>", null],
    ["not a url", null],
    ["", null],
    [null, null],
  ])("accepts %j as %j", (value, expected) => {
    expect(webUrl(value)).toBe(expected);
  });

  test("keeps unsafe links out of the details view", () => {
    const detail = toEventDetailView(
      makeEvent({
        registration_url: "javascript:alert(1)",
        image_url: "javascript:alert(1)",
      }),
    );

    expect(detail.registrationUrl).toBeNull();
    expect(detail.imageUrl).toBeNull();
  });
});

describe("byStartDate", () => {
  test("orders by start date with undated events last", () => {
    const cards = [
      toEventCardView(makeEvent({ id: 1, start_date: null })),
      toEventCardView(makeEvent({ id: 2, start_date: "2026-12-12" })),
      toEventCardView(makeEvent({ id: 3, start_date: "2026-10-06" })),
    ];

    expect(cards.sort(byStartDate).map((card) => card.id)).toEqual([3, 2, 1]);
  });
});

describe("formatTime", () => {
  test.each([
    ["00:15:00", "12:15 AM"],
    ["09:00:00", "9:00 AM"],
    ["12:00:00", "12:00 PM"],
    ["18:30:00", "6:30 PM"],
  ])("formats %s as %s", (gameTime, expected) => {
    expect(formatTime(gameTime)).toBe(expected);
  });
});

describe("formatToday", () => {
  test("spells out the weekday, month and day", () => {
    expect(formatToday(new Date(2026, 10, 30))).toBe("Monday, November 30");
  });
});

describe("formatDateRange", () => {
  test.each([
    [{ from: "2026-12-01", to: "2026-12-31" }, "Dec 1 to Dec 31"],
    [{ from: "2026-12-01", to: null }, "From Dec 1"],
    [{ from: null, to: "2026-12-31" }, "Until Dec 31"],
    [{ from: null, to: null }, "Any date"],
  ])("labels %o as %s", (range, expected) => {
    expect(formatDateRange(range)).toBe(expected);
  });
});
