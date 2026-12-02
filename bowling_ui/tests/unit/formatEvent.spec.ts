import { describe, expect, test } from "vitest";
import {
  byStartDate,
  formatDateRange,
  formatTime,
  formatToday,
  toEventCardView,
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
