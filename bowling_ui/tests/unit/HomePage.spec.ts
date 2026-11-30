import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, test, vi } from "vitest";
import HomePage from "@/views/HomePage.vue";
import { getEvents } from "@/services/apiClient";
import { makeEvent } from "../fixtures/events";

vi.mock("@/services/apiClient", () => ({
  getEvents: vi.fn(),
}));

const mockedGetEvents = vi.mocked(getEvents);

describe("HomePage.vue", () => {
  beforeEach(() => {
    mockedGetEvents.mockReset();
  });

  test("renders the header", async () => {
    mockedGetEvents.mockResolvedValue([]);
    const wrapper = mount(HomePage);
    await flushPromises();

    expect(wrapper.find(".bw-title").text()).toBe("What's coming up");
    expect(wrapper.find(".bw-today").text()).not.toBe("");
  });

  test("shows a loading message while events are fetched", () => {
    mockedGetEvents.mockReturnValue(new Promise(() => {}));
    const wrapper = mount(HomePage);

    expect(wrapper.find('[role="status"]').text()).toContain("Loading events");
  });

  test("splits events into tournament and weekly league sections", async () => {
    mockedGetEvents.mockResolvedValue([
      makeEvent(),
      makeEvent({ id: 2, name: "Southland Scratch Open", category: "tournament" }),
    ]);
    const wrapper = mount(HomePage);
    await flushPromises();

    const sections = wrapper.findAll(".bw-section");
    expect(sections).toHaveLength(2);
    expect(sections[0].find(".bw-section-title").text()).toBe("Tournaments");
    expect(sections[0].find(".bw-card-name").text()).toBe(
      "Southland Scratch Open",
    );
    expect(sections[1].find(".bw-section-title").text()).toBe("Weekly leagues");
    expect(sections[1].find(".bw-card").attributes("data-category")).toBe(
      "league",
    );
  });

  test("leaves out a section with no events", async () => {
    mockedGetEvents.mockResolvedValue([makeEvent()]);
    const wrapper = mount(HomePage);
    await flushPromises();

    const titles = wrapper.findAll(".bw-section-title").map((t) => t.text());
    expect(titles).toEqual(["Weekly leagues"]);
  });

  test("shows an empty message when there are no events", async () => {
    mockedGetEvents.mockResolvedValue([]);
    const wrapper = mount(HomePage);
    await flushPromises();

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
