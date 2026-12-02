<template>
  <div class="bw-dates">
    <button
      id="date-filter-toggle"
      type="button"
      class="bw-dates-button"
      :aria-pressed="isSet"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
        <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
      </svg>
      <span class="bw-dates-label">Starts: {{ label }}</span>
    </button>
    <ion-popover trigger="date-filter-toggle" class="bw-dates-popover">
      <div class="bw-dates-panel">
        <p class="bw-dates-title">Show events that start…</p>
        <label class="bw-dates-field">
          <span>On or after</span>
          <input
            type="date"
            name="from"
            :value="modelValue.from ?? ''"
            :max="modelValue.to ?? undefined"
            @change="onChange('from', $event)"
          />
        </label>
        <label class="bw-dates-field">
          <span>On or before</span>
          <input
            type="date"
            name="to"
            :value="modelValue.to ?? ''"
            :min="modelValue.from ?? undefined"
            @change="onChange('to', $event)"
          />
        </label>
        <button
          type="button"
          class="bw-dates-clear"
          :disabled="!isSet"
          @click="emit('update:modelValue', ANY_DATE)"
        >
          Any date
        </button>
      </div>
    </ion-popover>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { IonPopover } from "@ionic/vue";
import { ANY_DATE, isDateRangeSet, type DateRange } from "@/utils/eventMap";
import { formatDateRange } from "@/utils/formatEvent";

const props = defineProps<{ modelValue: DateRange }>();
const emit = defineEmits<{ "update:modelValue": [value: DateRange] }>();

const isSet = computed(() => isDateRangeSet(props.modelValue));
const label = computed(() => formatDateRange(props.modelValue));

/** A cleared date input gives "", which leaves that side open. */
function onChange(end: keyof DateRange, event: Event): void {
  const value = (event.target as HTMLInputElement).value || null;
  emit("update:modelValue", { ...props.modelValue, [end]: value });
}
</script>

<style scoped>
.bw-dates-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 52px;
  padding: 0 16px;
  font: inherit;
  font-size: 17px;
  font-weight: 700;
  color: var(--bw-text);
  background: var(--bw-surface);
  border: 2px solid var(--bw-control-border);
  border-radius: 26px;
  cursor: pointer;
}

.bw-dates-button[aria-pressed="true"] {
  color: var(--bw-surface);
  background: var(--bw-text);
  border-color: var(--bw-text);
}

.bw-dates-button svg {
  flex: 0 0 20px;
  width: 20px;
  height: 20px;
}

.bw-dates-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bw-dates-popover {
  --width: min(340px, calc(100vw - 32px));
  --background: var(--bw-surface);
}

.bw-dates-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
  color: var(--bw-text);
}

.bw-dates-title {
  margin: 0;
  font-size: 19px;
  font-weight: 800;
}

.bw-dates-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 17px;
  font-weight: 600;
  color: var(--bw-muted);
}

.bw-dates-field input {
  min-height: 52px;
  padding: 0 14px;
  font: inherit;
  font-size: 18px;
  color: var(--bw-text);
  color-scheme: light;
  background: var(--bw-surface);
  border: 2px solid var(--bw-control-border);
  border-radius: 12px;
}

.bw-dates-field input:focus-visible {
  outline: 3px solid var(--bw-league-ink);
  outline-offset: 1px;
}

.bw-dates-clear {
  min-height: 52px;
  font: inherit;
  font-size: 17px;
  font-weight: 700;
  color: var(--bw-text);
  background: var(--bw-bg);
  border: 2px solid var(--bw-control-border);
  border-radius: 26px;
  cursor: pointer;
}

.bw-dates-clear:disabled {
  opacity: 0.5;
  cursor: default;
}
</style>
