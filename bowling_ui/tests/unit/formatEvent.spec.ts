import { describe, expect, test } from "vitest";
import {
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
  test("shows a league as a weekly event with its season", () => {
    expect(toEventCardView(makeEvent())).toEqual({
      id: 1,
      kind: "league",
      name: "Fall Classic Mixed League",
      badge: { top: "Every", main: "Tue", bottom: "" },
      time: "6:30 PM",
      place: "Cal Bowl, Lakewood",
      season: "Oct 6 to Mar 30",
    });
  });

  test("shows a tournament with its calendar date", () => {
    expect(toEventCardView(tournament())).toMatchObject({
      kind: "tournament",
      badge: { top: "Sat", main: "10", bottom: "Oct" },
      time: "10:00 AM",
      season: "",
    });
  });

  test("notes how many days a multi-day tournament runs", () => {
    const card = toEventCardView(
      tournament({ start_date: "2026-10-24", end_date: "2026-10-25" }),
    );

    expect(card.time).toBe("10:00 AM · 2 days");
  });

  test("reads start_date as a local calendar date", () => {
    const card = toEventCardView(tournament({ start_date: "2026-11-01" }));

    expect(card.badge).toEqual({ top: "Sun", main: "1", bottom: "Nov" });
  });

  test("falls back to the start date's weekday when a league has no game_day", () => {
    const card = toEventCardView(makeEvent({ game_day: null }));

    expect(card.badge.main).toBe("Tue");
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

    expect(card.badge).toEqual({ top: "", main: "TBA", bottom: "" });
    expect(card.time).toBe("");
    expect(card.place).toBe("Location TBA");
  });

  test("shows only the start of a league season with no end date", () => {
    expect(toEventCardView(makeEvent({ end_date: null })).season).toBe(
      "Starts Oct 6",
    );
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
