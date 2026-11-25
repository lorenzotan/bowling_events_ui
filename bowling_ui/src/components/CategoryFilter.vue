<template>
  <div class="filter-panel">
    <div class="filter-head">
      <span class="filter-title">Filters</span>
    </div>
    <div class="filter-label">Type</div>
    <div class="filter-types">
      <button
        v-for="category in EVENT_CATEGORIES"
        :key="category"
        type="button"
        class="filter-type"
        :class="{ 'is-active': selected.has(category) }"
        :data-category="category"
        :aria-pressed="selected.has(category)"
        @click="emit('toggle', category)"
      >
        {{ category }}
      </button>
    </div>
    <p class="filter-note">// Location = visible map area</p>
    <button type="button" class="filter-clear" @click="emit('reset')">
      Clear All
    </button>
  </div>
</template>

<script setup lang="ts">
import { EVENT_CATEGORIES, type EventCategory } from "@/utils/eventMap";

defineProps<{ selected: ReadonlySet<EventCategory> }>();

const emit = defineEmits<{
  toggle: [category: EventCategory];
  reset: [];
}>();
</script>

<style scoped>
.filter-panel {
  padding: 14px 16px 16px;
  color: var(--sb-text);
  background: var(--sb-surface);
}

.filter-title,
.filter-label {
  font-family: var(--sb-font-mono);
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.filter-title {
  font-size: 10.5px;
  color: var(--sb-muted);
}

.filter-label {
  margin: 12px 0 7px;
  font-size: 9.5px;
  color: var(--sb-dim);
}

.filter-types {
  display: flex;
  gap: 8px;
}

.filter-type {
  flex: 1;
  padding: 11px 8px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--sb-dim);
  background: var(--sb-surface);
  border: 1px solid #242c38;
  border-radius: 8px;
  cursor: pointer;
}

.filter-type[data-category="league"] {
  --type-color: var(--sb-accent);
}

.filter-type[data-category="tournament"] {
  --type-color: var(--sb-alert);
}

.filter-type.is-active {
  color: var(--type-color);
  background: color-mix(in srgb, var(--type-color) 14%, transparent);
  border-color: var(--type-color);
}

.filter-note {
  margin: 12px 0 0;
  font-family: var(--sb-font-mono);
  font-size: 10px;
  color: var(--sb-dim);
}

.filter-clear {
  width: 100%;
  margin-top: 14px;
  padding: 10px;
  font-family: var(--sb-font-mono);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--sb-muted);
  background: transparent;
  border: 1px solid #242c38;
  border-radius: 8px;
  cursor: pointer;
}
</style>
