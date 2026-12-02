import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { beforeEach, describe, expect, test, vi } from "vitest";
import HomePage from "@/views/HomePage.vue";
import HouseMap from "@/components/HouseMap.vue";
import EventFilters from "@/components/EventFilters.vue";
import { getEvents, getLocations } from "@/services/apiClient";
import { makeEvent, makeLocation } from "../fixtures/events";

vi.mock("@/services/apiClient", () => ({
  getEvents: vi.fn(),
  getLocations: vi.fn(),
}));

const mockedGetEvents = vi.mocked(getEvents);
const mockedGetLocations = vi.mocked(getLocations);

const CAL_BOWL = makeLocation();
const WESTMINSTER = makeLocation({
  id: 2,
  name: "Westminster Lanes",
  address: "6471 Westminster Blvd",
  city: "Westminster",
  latitude: 33.75,
  longitude: -117.99,
});
const EMPTY_HOUSE = makeLocation({ id: 3, name: "Quiet Lanes", latitude: 33.8, longitude: -118.0 });
const EVENTS = [
  makeEvent(),
  makeEvent({ id: 2, name: "Southland Scratch Open", category: "tournament" }),
  makeEvent({ id: 3, name: "Westminster Tuesday Trios", location_id: 2, location: WESTMINSTER }),
];
const AROUND_CAL_BOWL = { south: 33.8, west: -118.2, north: 33.9, east: -118.1 };
const EVERYWHERE = { south: 33, west: -119, north: 35, east: -117 };

const passthrough = { template: "<div><slot /></div>" };

function mountPage(): VueWrapper {
  return mount(HomePage, {
    global: {
      stubs: { HouseMap: true, IonModal: passthrough, IonPopover: passthrough },
    },
  });
}

async function loadedPage(bounds = EVERYWHERE): Promise<VueWrapper> {
  const wrapper = mountPage();
  await flushPromises();
  wrapper.findComponent(HouseMap).vm.$emit("bounds-change", bounds);
  await flushPromises();
  return wrapper;
}

const cardNames = (wrapper: VueWrapper) =>
  wrapper.findAll(".sb-card-name").map((card) => card.text());

describe("HomePage.vue", () => {
  beforeEach(() => {
    mockedGetEvents.mockReset().mockResolvedValue(EVENTS);
    mockedGetLocations.mockReset().mockResolvedValue([CAL_BOWL, WESTMINSTER, EMPTY_HOUSE]);
  });

  test("renders the scoreboard header", () => {
    mockedGetEvents.mockReturnValue(new Promise(() => {}));
    const wrapper = mountPage();

    expect(wrapper.find(".sb-title").text()).toBe("My Bowling World");
    expect(wrapper.find(".sb-live-text").text()).toBe("Live Event Board");
  });

  test("shows a loading message while events are fetched", () => {
    mockedGetEvents.mockReturnValue(new Promise(() => {}));
    const wrapper = mountPage();

    expect(wrapper.find('[role="status"]').text()).toContain("Loading events");
  });

  test("passes every mapped house to the map, including ones with no events", async () => {
    const wrapper = await loadedPage();

    const houses = wrapper.findComponent(HouseMap).props("houses");
    expect(houses.map((h: { events: unknown[] }) => h.events.length)).toEqual([2, 1, 0]);
  });

  test("lists only events at houses inside the visible map area", async () => {
    const wrapper = await loadedPage(AROUND_CAL_BOWL);

    expect(cardNames(wrapper)).toEqual(["Fall Classic Mixed League", "Southland Scratch Open"]);
    expect(wrapper.find(".sheet-count").text()).toContain("2 events in view");
    expect(wrapper.find(".sb-live-text").text()).toBe("1 house in view");
  });

  test("selecting a house lists just its events", async () => {
    const wrapper = await loadedPage();

    wrapper.findComponent(HouseMap).vm.$emit("select", 2);
    await flushPromises();

    expect(wrapper.find(".sheet-house-name").text()).toBe("Westminster Lanes");
    expect(cardNames(wrapper)).toEqual(["Westminster Tuesday Trios"]);

    await wrapper.find(".sheet-back").trigger("click");
    expect(cardNames(wrapper)).toHaveLength(3);
  });

  test("a house with no events says so", async () => {
    const wrapper = await loadedPage();

    wrapper.findComponent(HouseMap).vm.$emit("select", 3);
    await flushPromises();

    expect(wrapper.find(".sheet-body .sb-message").text()).toContain("No events scheduled here");
  });

  test("the type filter narrows the list and the pin counts", async () => {
    const wrapper = await loadedPage();

    wrapper.findComponent(EventFilters).vm.$emit("toggle", "league");
    await flushPromises();

    expect(cardNames(wrapper)).toEqual(["Southland Scratch Open"]);
    const houses = wrapper.findComponent(HouseMap).props("houses");
    expect(houses.map((h: { events: unknown[] }) => h.events.length)).toEqual([1, 0, 0]);
    expect(wrapper.find(".sb-badge").exists()).toBe(true);
  });

  test("the last selected type can't be turned off", async () => {
    const wrapper = await loadedPage();
    const filter = wrapper.findComponent(EventFilters);

    filter.vm.$emit("toggle", "league");
    filter.vm.$emit("toggle", "tournament");
    await flushPromises();

    expect(cardNames(wrapper)).toEqual(["Southland Scratch Open"]);
  });

  test("the date filter keeps events starting in the range", async () => {
    mockedGetEvents.mockResolvedValue([
      makeEvent(),
      makeEvent({ id: 2, name: "Holiday Doubles", category: "tournament", start_date: "2026-12-12" }),
    ]);
    const wrapper = await loadedPage();
    const filter = wrapper.findComponent(EventFilters);

    await filter.find('input[name="from"]').setValue("2026-12-01");
    await filter.find('input[name="to"]').setValue("2026-12-31");
    await flushPromises();

    expect(cardNames(wrapper)).toEqual(["Holiday Doubles"]);
    expect(wrapper.find(".sb-badge").text()).toBe("1");

    await filter.find(".filter-clear").trigger("click");
    await flushPromises();

    expect(cardNames(wrapper)).toHaveLength(2);
    expect(wrapper.find(".sb-badge").exists()).toBe(false);
  });

  test("shows an error with a retry that refetches", async () => {
    mockedGetEvents.mockReset()
      .mockRejectedValueOnce(new Error("Network Error"))
      .mockResolvedValueOnce(EVENTS);
    const wrapper = mountPage();
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain("Couldn't reach the event board");

    await wrapper.find(".sb-retry").trigger("click");
    await flushPromises();

    expect(mockedGetEvents).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });
});
