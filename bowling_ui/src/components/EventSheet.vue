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
            ‹ In view
          </button>
          <span v-if="status === 'ready'" class="sheet-count">
            <b>{{ events.length }}</b>
            {{ events.length === 1 ? "event" : "events" }}{{ house ? "" : " in view" }}
          </span>
          <span v-else-if="status === 'loading'" class="sheet-note" role="status">
            // Loading events…
          </span>
          <!-- In the header so it shows even while the sheet only peeks. -->
          <template v-else>
            <span class="sheet-note" role="alert">// Couldn't reach the event board</span>
            <button type="button" class="sb-retry" @click="emit('retry')">Retry</button>
          </template>
        </div>
        <div v-if="house" class="sheet-house">
          <h2 class="sheet-house-name">{{ house.location.name }}</h2>
          <div class="sheet-house-address">{{ address }}</div>
        </div>
      </header>

      <ion-content class="sheet-body">
        <p v-if="status === 'ready' && events.length === 0" class="sb-message">
          {{ emptyMessage }}
        </p>
        <ul v-else-if="status === 'ready'" class="sb-list">
          <li v-for="event in events" :key="event.id">
            <EventCard :event="event" />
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
import type { Event } from "@/services/apiClient";
import type { LoadStatus } from "@/composables/useEventMap";
import type { House } from "@/utils/eventMap";

const props = defineProps<{
  events: Event[];
  house: House | null;
  status: LoadStatus;
  /** Whether a type filter is hiding some events. */
  isFiltered: boolean;
}>();

const emit = defineEmits<{
  "clear-selection": [];
  retry: [];
}>();

/** Sheet heights as a fraction of the screen: peek, half, nearly full. */
const PEEK = 0.14;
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
  if (props.isFiltered) return "// No events match your filters";
  if (props.house) return "// No events scheduled here";
  return "// No events in this area — zoom out or pan the map";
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
  --background: var(--sb-bg);
  --border-radius: 18px;
  --box-shadow: 0 -14px 30px -10px rgba(0, 0, 0, 0.7);
  --handle-background: #2e3744;
}

.sheet {
  display: flex;
  flex-direction: column;
  height: 100%;
  border-top: 1px solid #242c38;
  border-radius: 18px 18px 0 0;
}

.sheet-head {
  flex: 0 0 auto;
  padding: 20px 16px 12px;
  border-bottom: 1px solid var(--sb-divider);
}

.sheet-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 28px;
}

.sheet-count {
  font-family: var(--sb-font-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--sb-muted);
}

.sheet-count b {
  margin-right: 2px;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--sb-accent);
}

.sheet-note {
  flex: 1;
  font-family: var(--sb-font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--sb-dim);
}

.sheet-back {
  padding: 5px 9px 5px 7px;
  font-family: var(--sb-font-mono);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--sb-muted);
  background: var(--sb-surface);
  border: 1px solid #242c38;
  border-radius: 7px;
  cursor: pointer;
}

.sheet-back:hover,
.sheet-back:focus-visible {
  color: var(--sb-accent);
  border-color: var(--sb-accent);
}

.sheet-house-name {
  margin: 10px 0 3px;
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.sheet-house-address {
  font-size: 11.5px;
  color: var(--sb-subtle);
}

.sheet-body {
  flex: 1 1 auto;
  --background: var(--sb-bg);
}

.sb-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 12px 16px 24px;
  list-style: none;
}

.sb-message {
  margin: 0;
  padding: 36px 24px;
  font-family: var(--sb-font-mono);
  font-size: 12px;
  line-height: 1.7;
  letter-spacing: 0.05em;
  text-align: center;
  text-transform: uppercase;
  color: var(--sb-dim);
}

.sb-retry {
  flex: 0 0 auto;
  padding: 7px 14px;
  font-family: var(--sb-font-mono);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--sb-accent);
  background: color-mix(in srgb, var(--sb-accent) 14%, transparent);
  border: 1px solid var(--sb-accent);
  border-radius: 8px;
  cursor: pointer;
}
</style>
