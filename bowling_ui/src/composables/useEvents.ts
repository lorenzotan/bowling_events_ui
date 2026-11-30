import { computed, ref } from "vue";
import { getEvents, type Event } from "@/services/apiClient";
import { toEventCardView } from "@/utils/formatEvent";

export type LoadStatus = "loading" | "error" | "ready";

/**
 * Event list plus its fetch status; call `load` to fetch or retry.
 * `tournaments` and `leagues` are the display-ready cards for each section.
 */
export function useEvents() {
  const events = ref<Event[]>([]);
  const status = ref<LoadStatus>("loading");

  const cards = computed(() => events.value.map(toEventCardView));
  const tournaments = computed(() =>
    cards.value.filter((card) => card.kind === "tournament"),
  );
  const leagues = computed(() =>
    cards.value.filter((card) => card.kind === "league"),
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

  return { events, status, tournaments, leagues, load };
}
