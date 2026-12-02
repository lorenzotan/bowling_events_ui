<template>
  <ion-page>
    <ScoreboardHeader :status-text="statusText">
      <template #end>
        <button
          id="filter-toggle"
          type="button"
          class="sb-icon-btn"
          aria-label="Filters"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polygon points="3 4 21 4 14 12.5 14 19 10 21 10 12.5 3 4" />
          </svg>
          <span
            v-if="activeFilterCount > 0"
            class="sb-badge"
            :aria-label="`${activeFilterCount} ${activeFilterCount === 1 ? 'filter' : 'filters'} on`"
          >{{ activeFilterCount }}</span>
        </button>
      </template>
    </ScoreboardHeader>

    <ion-content :scroll-y="false">
      <HouseMap
        :houses="houses"
        :selected-id="selectedHouse?.location.id ?? null"
        @select="onSelectHouse"
        @clear-selection="selectHouse(null)"
        @bounds-change="setBounds"
      />
      <ion-popover trigger="filter-toggle" class="filter-popover">
        <EventFilters
          :selected="categories"
          :date-range="dateRange"
          @toggle="toggleCategory"
          @change-dates="setDateRange"
          @reset="resetFilters"
        />
      </ion-popover>
    </ion-content>

    <EventSheet
      ref="sheet"
      :events="listedEvents"
      :house="selectedHouse"
      :status="status"
      :is-filtered="activeFilterCount > 0"
      @clear-selection="selectHouse(null)"
      @retry="load"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { IonContent, IonPage, IonPopover } from "@ionic/vue";
import EventFilters from "@/components/EventFilters.vue";
import EventSheet from "@/components/EventSheet.vue";
import HouseMap from "@/components/HouseMap.vue";
import ScoreboardHeader from "@/components/ScoreboardHeader.vue";
import { useEventMap } from "@/composables/useEventMap";

const {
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
} = useEventMap();

const sheet = ref<InstanceType<typeof EventSheet> | null>(null);

const statusText = computed(() => {
  if (status.value !== "ready") return "Live Event Board";
  const count = housesInView.value.length;
  return `${count} ${count === 1 ? "house" : "houses"} in view`;
});

function onSelectHouse(id: number): void {
  selectHouse(id);
  sheet.value?.reveal();
}

onMounted(load);
</script>

<style scoped>
.sb-icon-btn {
  position: relative;
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  margin-top: 1px;
  padding: 0;
  color: var(--sb-muted);
  background: var(--sb-surface);
  border: 1px solid #242c38;
  border-radius: 10px;
  cursor: pointer;
}

.sb-icon-btn:hover,
.sb-icon-btn:focus-visible {
  color: var(--sb-accent);
  border-color: var(--sb-accent);
}

.sb-icon-btn svg {
  width: 18px;
  height: 18px;
}

.sb-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  font-family: var(--sb-font-mono);
  font-size: 9px;
  font-weight: 800;
  color: var(--sb-bg);
  background: var(--sb-alert);
  border-radius: 8px;
}

.filter-popover {
  --background: var(--sb-surface);
  --width: 280px;
}
</style>
