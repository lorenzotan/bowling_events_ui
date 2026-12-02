import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { beforeEach, describe, expect, test, vi } from "vitest";
import HomePage from "@/views/HomePage.vue";
import HouseMap from "@/components/HouseMap.vue";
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
// Out of date order on purpose: the sheet sorts by start date.
const EVENTS = [
  makeEvent({ id: 3, name: "Westminster Tuesday Trios", start_date: "2026-11-03", location_id: 2, location: WESTMINSTER }),
  makeEvent({ id: 2, name: "Southland Scratch Open", category: "tournament", start_date: "2026-10-10" }),
  makeEvent({
    start_date: "2026-10-06",
    subcategory: "casual",
    description: "A friendly mixed league.",
    registration_url: "https://forms.example.com/join",
  }),
];
const AROUND_CAL_BOWL = { south: 33.8, west: -118.2, north: 33.9, east: -118.1 };
const EVERYWHERE = { south: 33, west: -119, north: 35, east: -117 };

const passthrough = { template: "<div><slot /></div>" };

function mountPage(): VueWrapper {
  return mount(HomePage, {
    global: {
      stubs: {
        HouseMap: true,
        IonContent: passthrough,
        IonModal: passthrough,
        IonPopover: passthrough,
      },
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
  wrapper.findAll(".bw-card-name").map((card) => card.text());

const filterButton = (wrapper: VueWrapper, label: string) =>
  wrapper.findAll(".bw-filter-button").find((b) => b.text() === label)!;

const pinCounts = (wrapper: VueWrapper) =>
  wrapper
    .findComponent(HouseMap)
    .props("houses")
    .map((h: { events: unknown[] }) => h.events.length);

describe("HomePage.vue", () => {
  beforeEach(() => {
    mockedGetEvents.mockReset().mockResolvedValue(EVENTS);
    mockedGetLocations.mockReset().mockResolvedValue([CAL_BOWL, WESTMINSTER, EMPTY_HOUSE]);
  });

  test("renders the header", () => {
    mockedGetEvents.mockReturnValue(new Promise(() => {}));
    const wrapper = mountPage();

    expect(wrapper.find(".bw-title").text()).toBe("What's coming up");
    expect(wrapper.find(".bw-today").text()).not.toBe("");
  });

  test("shows a loading message while events are fetched", () => {
    mockedGetEvents.mockReturnValue(new Promise(() => {}));
    const wrapper = mountPage();

    expect(wrapper.find('[role="status"]').text()).toContain("Loading events");
  });

  test("passes every mapped house to the map, including ones with no events", async () => {
    const wrapper = await loadedPage();

    expect(pinCounts(wrapper)).toEqual([2, 1, 0]);
  });

  test("lists the events on the map in date order, color-coded", async () => {
    const wrapper = await loadedPage();

    expect(cardNames(wrapper)).toEqual([
      "Fall Classic Mixed League",
      "Southland Scratch Open",
      "Westminster Tuesday Trios",
    ]);
    expect(
      wrapper.findAll(".bw-card").map((card) => card.attributes("data-category")),
    ).toEqual(["league", "tournament", "league"]);
  });

  test("lists only events at houses inside the visible map area", async () => {
    const wrapper = await loadedPage(AROUND_CAL_BOWL);

    expect(cardNames(wrapper)).toEqual(["Fall Classic Mixed League", "Southland Scratch Open"]);
    expect(wrapper.find(".sheet-count").text()).toContain("2 events on the map");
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

  test("tapping a card shows its details, and Back returns to the list", async () => {
    const wrapper = await loadedPage();

    await wrapper.findAll(".bw-card")[0].trigger("click");

    expect(wrapper.find(".bw-details-name").text()).toBe("Fall Classic Mixed League");
    expect(wrapper.find(".bw-details-label").text()).toBe("Casual league");
    expect(wrapper.find(".bw-details-description").text()).toBe("A friendly mixed league.");
    const signUp = wrapper.find("a.bw-details-button.is-primary");
    expect(signUp.text()).toBe("Sign up");
    expect(signUp.attributes("href")).toBe("https://forms.example.com/join");
    expect(signUp.attributes("target")).toBe("_blank");
    expect(cardNames(wrapper)).toEqual([]);

    await wrapper.find(".sheet-back").trigger("click");

    expect(wrapper.find(".bw-details").exists()).toBe(false);
    expect(cardNames(wrapper)).toHaveLength(3);
  });

  test("an event without a sign-up link says to ask at the house", async () => {
    const wrapper = await loadedPage();

    await wrapper.findAll(".bw-card")[1].trigger("keydown", { key: "Enter" });

    expect(wrapper.find(".bw-details-name").text()).toBe("Southland Scratch Open");
    expect(wrapper.find(".is-primary").exists()).toBe(false);
    expect(wrapper.find(".bw-details-note").text()).toContain("ask at the front desk");
  });

  test("selecting a house closes the open details", async () => {
    const wrapper = await loadedPage();
    await wrapper.findAll(".bw-card")[0].trigger("click");

    wrapper.findComponent(HouseMap).vm.$emit("select", 2);
    await flushPromises();

    expect(wrapper.find(".bw-details").exists()).toBe(false);
    expect(cardNames(wrapper)).toEqual(["Westminster Tuesday Trios"]);
  });

  test("a house with no events says so", async () => {
    const wrapper = await loadedPage();

    wrapper.findComponent(HouseMap).vm.$emit("select", 3);
    await flushPromises();

    expect(wrapper.find(".sheet-message").text()).toContain("No events are scheduled here");
  });

  test("the type filter narrows the list and the pin counts", async () => {
    const wrapper = await loadedPage();

    await filterButton(wrapper, "Tournaments").trigger("click");

    expect(cardNames(wrapper)).toEqual(["Southland Scratch Open"]);
    expect(pinCounts(wrapper)).toEqual([1, 0, 0]);
    expect(filterButton(wrapper, "Tournaments").attributes("aria-pressed")).toBe("true");

    await filterButton(wrapper, "All").trigger("click");
    expect(cardNames(wrapper)).toHaveLength(3);
  });

  test("the date filter keeps events starting in the range", async () => {
    const wrapper = await loadedPage();

    await wrapper.find('input[name="from"]').setValue("2026-10-07");
    await wrapper.find('input[name="to"]').setValue("2026-10-31");

    expect(cardNames(wrapper)).toEqual(["Southland Scratch Open"]);
    expect(wrapper.find("#date-filter-toggle").text()).toContain("Oct 7 to Oct 31");
    expect(wrapper.find("#date-filter-toggle").attributes("aria-pressed")).toBe("true");

    await wrapper.find(".bw-dates-clear").trigger("click");

    expect(cardNames(wrapper)).toHaveLength(3);
    expect(wrapper.find("#date-filter-toggle").text()).toContain("Any date");
  });

  test("says so when the filters match nothing", async () => {
    const wrapper = await loadedPage();

    await wrapper.find('input[name="from"]').setValue("2027-01-01");

    expect(wrapper.find(".sheet-message").text()).toContain("No events match your choices");
  });

  test("shows an error with a retry that refetches", async () => {
    mockedGetEvents.mockReset()
      .mockRejectedValueOnce(new Error("Network Error"))
      .mockResolvedValueOnce(EVENTS);
    const wrapper = mountPage();
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain("couldn't load the events");

    await wrapper.find(".sheet-retry").trigger("click");
    await flushPromises();

    expect(mockedGetEvents).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });
});
