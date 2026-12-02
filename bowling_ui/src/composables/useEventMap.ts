import { computed, ref, shallowRef } from "vue";
import {
  getEvents,
  getLocations,
  type Event,
  type Location,
} from "@/services/apiClient";
import {
  ANY_DATE,
  buildHouses,
  eventsAtHouses,
  filterByCategory,
  filterByStartDate,
  isDateRangeSet,
  isInBounds,
  type DateRange,
  type EventFilter,
  type MapBounds,
} from "@/utils/eventMap";
import {
  byStartDate,
  toEventCardView,
  toEventDetailView,
} from "@/utils/formatEvent";

export type LoadStatus = "loading" | "error" | "ready";

/**
 * State for the event map: fetched houses and events, the type and
 * start-date filters, the visible map area and the selected house.
 *
 * The sheet lists the selected house's events, or else every event at
 * a house inside the visible map area, as cards ordered by start date.
 * Selecting one of those events shows its details instead.
 */
export function useEventMap() {
  const locations = shallowRef<Location[]>([]);
  const events = shallowRef<Event[]>([]);
  const status = ref<LoadStatus>("loading");
  const filter = ref<EventFilter>("all");
  const dateRange = ref<DateRange>(ANY_DATE);
  const bounds = ref<MapBounds | null>(null);
  const selectedHouseId = ref<number | null>(null);
  const selectedEventId = ref<number | null>(null);

  async function load(): Promise<void> {
    status.value = "loading";
    try {
      [locations.value, events.value] = await Promise.all([
        getLocations(),
        getEvents(),
      ]);
      status.value = "ready";
    } catch {
      status.value = "error";
    }
  }

  const filteredEvents = computed(() =>
    filterByStartDate(
      filterByCategory(events.value, filter.value),
      dateRange.value,
    ),
  );
  const houses = computed(() =>
    buildHouses(locations.value, filteredEvents.value),
  );
  const housesInView = computed(() => {
    const area = bounds.value;
    return area ? houses.value.filter((h) => isInBounds(h.location, area)) : [];
  });
  const selectedHouse = computed(
    () =>
      houses.value.find((h) => h.location.id === selectedHouseId.value) ??
      null,
  );
  const cards = computed(() =>
    (selectedHouse.value
      ? selectedHouse.value.events
      : eventsAtHouses(filteredEvents.value, housesInView.value)
    )
      .map(toEventCardView)
      .sort(byStartDate),
  );
  const eventDetail = computed(() => {
    const event = events.value.find((e) => e.id === selectedEventId.value);
    return event ? toEventDetailView(event) : null;
  });
  /** Whether the type or date filter is hiding some events. */
  const isFiltered = computed(
    () => filter.value !== "all" || isDateRangeSet(dateRange.value),
  );

  function setDateRange(range: DateRange): void {
    dateRange.value = range;
  }

  function selectHouse(id: number | null): void {
    selectedHouseId.value = id;
    selectedEventId.value = null;
  }

  function selectEvent(id: number | null): void {
    selectedEventId.value = id;
  }

  function setBounds(area: MapBounds): void {
    bounds.value = area;
  }

  return {
    status,
    load,
    filter,
    dateRange,
    setDateRange,
    isFiltered,
    houses,
    selectedHouse,
    selectHouse,
    cards,
    eventDetail,
    selectEvent,
    setBounds,
  };
}
