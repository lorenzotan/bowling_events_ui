<template>
  <div class="bw-filter" role="group" aria-label="Show events">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="bw-filter-button"
      :data-category="option.value"
      :aria-pressed="modelValue === option.value"
      @click="emit('update:modelValue', option.value)"
    >
      <span v-if="option.value !== 'all'" class="bw-filter-dot" aria-hidden="true"></span>
      {{ option.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import type { EventFilter } from "@/composables/useEvents";

defineProps<{ modelValue: EventFilter }>();
const emit = defineEmits<{ "update:modelValue": [value: EventFilter] }>();

const options: { value: EventFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "league", label: "Leagues" },
  { value: "tournament", label: "Tournaments" },
];
</script>

<style scoped>
.bw-filter {
  display: flex;
  gap: 8px;
}

.bw-filter-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 52px;
  padding: 0 10px;
  font: inherit;
  font-size: 17px;
  font-weight: 700;
  color: var(--bw-text);
  background: var(--bw-surface);
  border: 2px solid var(--bw-control-border);
  border-radius: 26px;
  cursor: pointer;
}

.bw-filter-button[data-category="all"] {
  flex: 0.7;
}

.bw-filter-button[data-category="tournament"] {
  flex: 1.35;
}

.bw-filter-button[aria-pressed="true"] {
  color: var(--bw-surface);
  background: var(--bw-text);
  border-color: var(--bw-text);
}

.bw-filter-dot {
  flex: 0 0 12px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.bw-filter-button[data-category="league"] .bw-filter-dot {
  background: var(--bw-league-ink);
}

.bw-filter-button[data-category="tournament"] .bw-filter-dot {
  background: var(--bw-tournament-ink);
}

.bw-filter-button[aria-pressed="true"] .bw-filter-dot {
  background: var(--bw-surface);
}
</style>
