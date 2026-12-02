import { computed, ref, shallowRef } from "vue";
import {
  getEvents,
  getLocations,
  type Event,
  type Location,
} from "@/services/apiClient";
import {
  ANY_DATE,
  EVENT_CATEGORIES,
  buildHouses,
  eventsAtHouses,
  filterByCategory,
  filterByStartDate,
  isDateRangeSet,
  isInBounds,
  type DateRange,
  type EventCategory,
  type MapBounds,
} from "@/utils/eventMap";

export type LoadStatus = "loading" | "error" | "ready";

/**
 * State for the event map: fetched houses and events, the type and
 * start-date filters, the visible map area and the selected house.
 *
 * The sheet lists the selected house's events, or else every event at
 * a house inside the visible map area.
 */
export function useEventMap() {
  const locations = shallowRef<Location[]>([]);
  const events = shallowRef<Event[]>([]);
  const status = ref<LoadStatus>("loading");
  const categories = ref<ReadonlySet<EventCategory>>(new Set(EVENT_CATEGORIES));
  const dateRange = ref<DateRange>(ANY_DATE);
  const bounds = ref<MapBounds | null>(null);
  const selectedHouseId = ref<number | null>(null);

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
      filterByCategory(events.value, categories.value),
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
  const listedEvents = computed(() =>
    selectedHouse.value
      ? selectedHouse.value.events
      : eventsAtHouses(filteredEvents.value, housesInView.value),
  );
  /** How many filters (type, date) are narrowing the events. */
  const activeFilterCount = computed(
    () =>
      Number(categories.value.size < EVENT_CATEGORIES.length) +
      Number(isDateRangeSet(dateRange.value)),
  );

  /** Turn a category on or off; at least one always stays on. */
  function toggleCategory(category: EventCategory): void {
    const next = new Set(categories.value);
    if (next.has(category)) {
      if (next.size === 1) return;
      next.delete(category);
    } else {
      next.add(category);
    }
    categories.value = next;
  }

  function setDateRange(range: DateRange): void {
    dateRange.value = range;
  }

  function resetFilters(): void {
    categories.value = new Set(EVENT_CATEGORIES);
    dateRange.value = ANY_DATE;
  }

  function selectHouse(id: number | null): void {
    selectedHouseId.value = id;
  }

  function setBounds(area: MapBounds): void {
    bounds.value = area;
  }

  return {
    status,
    load,
    categories,
    dateRange,
    activeFilterCount,
    toggleCategory,
    setDateRange,
    resetFilters,
    houses,
    housesInView,
    selectedHouse,
    selectHouse,
    listedEvents,
    setBounds,
  };
}
