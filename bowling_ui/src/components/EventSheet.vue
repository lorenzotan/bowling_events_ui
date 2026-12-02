<template>
  <ion-modal
    ref="modal"
    class="event-sheet"
    :is-open="true"
    :breakpoints="BREAKPOINTS"
    :initial-breakpoint="PEEK"
    :backdrop-breakpoint="1"
    :backdrop-dismiss="false"
    :can-dismiss="false"
    handle-behavior="cycle"
    @ion-breakpoint-did-change="onBreakpointChange"
  >
    <div class="sheet">
      <header class="sheet-head">
        <div class="sheet-bar">
          <button
            v-if="house"
            type="button"
            class="sheet-back"
            @click="emit('clear-selection')"
          >
            ‹ Back
          </button>
          <p v-if="status === 'ready'" class="sheet-count">
            <b>{{ cards.length }}</b>
            {{ cards.length === 1 ? "event" : "events" }}
            {{ house ? "here" : "on the map" }}
          </p>
          <p v-else-if="status === 'loading'" class="sheet-note" role="status">
            Loading events…
          </p>
          <!-- In the header so it shows even while the sheet only peeks. -->
          <template v-else>
            <p class="sheet-note" role="alert">We couldn't load the events.</p>
            <button type="button" class="sheet-retry" @click="emit('retry')">
              Try again
            </button>
          </template>
        </div>
        <div v-if="house" class="sheet-house">
          <h2 class="sheet-house-name">{{ house.location.name }}</h2>
          <p class="sheet-house-address">{{ address }}</p>
        </div>
      </header>

      <ion-content class="sheet-body">
        <p v-if="status === 'ready' && cards.length === 0" class="sheet-message">
          {{ emptyMessage }}
        </p>
        <ul v-else-if="status === 'ready'" class="sheet-list">
          <li v-for="card in cards" :key="card.id">
            <EventCard :card="card" />
          </li>
        </ul>
      </ion-content>
    </div>
  </ion-modal>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { IonContent, IonModal } from "@ionic/vue";
import EventCard from "@/components/EventCard.vue";
import type { LoadStatus } from "@/composables/useEventMap";
import type { House } from "@/utils/eventMap";
import type { EventCardView } from "@/utils/formatEvent";

const props = defineProps<{
  cards: EventCardView[];
  house: House | null;
  status: LoadStatus;
  /** Whether the type or date filter is hiding some events. */
  isFiltered: boolean;
}>();

const emit = defineEmits<{
  "clear-selection": [];
  retry: [];
}>();

/** Sheet heights as a fraction of the screen: peek, half, nearly full. */
const PEEK = 0.16;
const HALF = 0.5;
const FULL = 0.86;
const BREAKPOINTS = [PEEK, HALF, FULL];

const modal = ref<InstanceType<typeof IonModal> | null>(null);
const breakpoint = ref(PEEK);

const address = computed(() => {
  const location = props.house?.location;
  return location ? `${location.address}, ${location.city}, ${location.state}` : "";
});

const emptyMessage = computed(() => {
  if (props.isFiltered) {
    return "No events match your choices. Try All, or Any date.";
  }
  if (props.house) return "No events are scheduled here yet.";
  return "No events in this part of the map. Zoom out to see more.";
});

function onBreakpointChange(event: CustomEvent<{ breakpoint: number }>): void {
  breakpoint.value = event.detail.breakpoint;
}

/** Raise the sheet to half height if it's only peeking. */
async function reveal(): Promise<void> {
  if (breakpoint.value > PEEK) return;
  await modal.value?.$el?.setCurrentBreakpoint?.(HALF);
}

defineExpose({ reveal });
</script>

<style scoped>
.event-sheet {
  --background: var(--bw-bg);
  --border-radius: 20px;
  --box-shadow: 0 -8px 24px rgba(60, 40, 10, 0.22);
  --handle-background: var(--bw-control-border);
}

.sheet {
  display: flex;
  flex-direction: column;
  height: 100%;
  color: var(--bw-text);
}

.sheet-head {
  flex: 0 0 auto;
  padding: 22px 16px 14px;
  background: var(--bw-surface);
  border-bottom: 2px solid var(--bw-border);
}

.sheet-head p {
  margin: 0;
}

.sheet-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
}

.sheet-count {
  font-size: 19px;
  font-weight: 600;
}

.sheet-count b {
  font-weight: 800;
}

.sheet-note {
  flex: 1;
  font-size: 18px;
  font-weight: 600;
}

.sheet-back,
.sheet-retry {
  flex: 0 0 auto;
  min-height: 44px;
  padding: 0 18px;
  font: inherit;
  font-size: 17px;
  font-weight: 700;
  border-radius: 22px;
  cursor: pointer;
}

.sheet-back {
  color: var(--bw-text);
  background: var(--bw-surface);
  border: 2px solid var(--bw-control-border);
}

.sheet-retry {
  color: #ffffff;
  background: var(--bw-league-ink);
  border: none;
}

.sheet-house-name {
  margin: 12px 0 4px;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.2;
}

.sheet-house-address {
  font-size: 18px;
  color: var(--bw-muted);
}

.sheet-body {
  flex: 1 1 auto;
  --background: var(--bw-bg);
}

.sheet-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 0;
  padding: 16px 16px 32px;
  list-style: none;
}

.sheet-message {
  margin: 16px;
  padding: 28px 20px;
  font-size: 20px;
  line-height: 1.4;
  text-align: center;
  background: var(--bw-surface);
  border: 2px solid var(--bw-border);
  border-radius: 14px;
}
</style>
