import { computed, ref } from "vue";
import { getEvents, type Event } from "@/services/apiClient";
import {
  byStartDate,
  toEventCardView,
  type EventKind,
} from "@/utils/formatEvent";

export type LoadStatus = "loading" | "error" | "ready";
export type EventFilter = "all" | EventKind;

/**
 * Event list plus its fetch status; call `load` to fetch or retry.
 * `cards` are the display-ready events matching `filter`, ordered by date.
 */
export function useEvents() {
  const events = ref<Event[]>([]);
  const status = ref<LoadStatus>("loading");
  const filter = ref<EventFilter>("all");

  const cards = computed(() =>
    events.value
      .map(toEventCardView)
      .filter((card) => filter.value === "all" || card.kind === filter.value)
      .sort(byStartDate),
  );

  async function load(): Promise<void> {
    status.value = "loading";
    try {
      events.value = await getEvents();
      status.value = "ready";
    } catch {
      status.value = "error";
    }
  }

  return { events, status, filter, cards, load };
}
