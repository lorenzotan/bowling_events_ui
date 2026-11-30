import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, test, vi } from "vitest";
import HomePage from "@/views/HomePage.vue";
import { getEvents } from "@/services/apiClient";
import { makeEvent } from "../fixtures/events";

vi.mock("@/services/apiClient", () => ({
  getEvents: vi.fn(),
}));

const mockedGetEvents = vi.mocked(getEvents);

const league = makeEvent({ id: 1, start_date: "2026-10-06" });
const tournament = makeEvent({
  id: 2,
  name: "Southland Scratch Open",
  category: "tournament",
  start_date: "2026-10-10",
});
const laterLeague = makeEvent({
  id: 3,
  name: "Senior Sunday League",
  start_date: "2026-11-01",
});

async function mountWith(events = [laterLeague, tournament, league]) {
  mockedGetEvents.mockResolvedValue(events);
  const wrapper = mount(HomePage);
  await flushPromises();
  return wrapper;
}

const cardNames = (wrapper: Awaited<ReturnType<typeof mountWith>>) =>
  wrapper.findAll(".bw-card-name").map((name) => name.text());

describe("HomePage.vue", () => {
  beforeEach(() => {
    mockedGetEvents.mockReset();
  });

  test("renders the header", async () => {
    const wrapper = await mountWith([]);

    expect(wrapper.find(".bw-title").text()).toBe("What's coming up");
    expect(wrapper.find(".bw-today").text()).not.toBe("");
  });

  test("shows a loading message while events are fetched", () => {
    mockedGetEvents.mockReturnValue(new Promise(() => {}));
    const wrapper = mount(HomePage);

    expect(wrapper.find('[role="status"]').text()).toContain("Loading events");
  });

  test("lists every event in date order, color-coded by category", async () => {
    const wrapper = await mountWith();

    expect(cardNames(wrapper)).toEqual([
      "Fall Classic Mixed League",
      "Southland Scratch Open",
      "Senior Sunday League",
    ]);
    expect(
      wrapper.findAll(".bw-card").map((card) => card.attributes("data-category")),
    ).toEqual(["league", "tournament", "league"]);
  });

  test("filters to leagues or tournaments", async () => {
    const wrapper = await mountWith();
    const button = (label: string) =>
      wrapper.findAll(".bw-filter-button").find((b) => b.text() === label)!;

    await button("Tournaments").trigger("click");
    expect(cardNames(wrapper)).toEqual(["Southland Scratch Open"]);
    expect(button("Tournaments").attributes("aria-pressed")).toBe("true");

    await button("Leagues").trigger("click");
    expect(cardNames(wrapper)).toEqual([
      "Fall Classic Mixed League",
      "Senior Sunday League",
    ]);

    await button("All").trigger("click");
    expect(cardNames(wrapper)).toHaveLength(3);
  });

  test("says so when a filter matches nothing", async () => {
    const wrapper = await mountWith([league]);

    const tournaments = wrapper
      .findAll(".bw-filter-button")
      .find((b) => b.text() === "Tournaments")!;
    await tournaments.trigger("click");

    expect(wrapper.find(".bw-message").text()).toContain("No tournaments");
  });

  test("shows an empty message when there are no events", async () => {
    const wrapper = await mountWith([]);

    expect(wrapper.find(".bw-message").text()).toContain("No events");
    expect(wrapper.find(".bw-card").exists()).toBe(false);
  });

  test("shows an error with a retry that refetches", async () => {
    mockedGetEvents
      .mockRejectedValueOnce(new Error("Network Error"))
      .mockResolvedValueOnce([makeEvent()]);
    const wrapper = mount(HomePage);
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain(
      "couldn't load the events",
    );

    await wrapper.find(".bw-retry").trigger("click");
    await flushPromises();

    expect(mockedGetEvents).toHaveBeenCalledTimes(2);
    expect(wrapper.findAll(".bw-card")).toHaveLength(1);
  });
});
