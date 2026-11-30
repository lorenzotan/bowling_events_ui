<template>
  <section class="bw-section" :aria-labelledby="headingId">
    <div class="bw-section-heading">
      <ion-icon :icon="icon" class="bw-section-icon" :data-category="kind" aria-hidden="true" />
      <h2 :id="headingId" class="bw-section-title">{{ title }}</h2>
    </div>
    <ul class="bw-list">
      <li v-for="card in cards" :key="card.id">
        <EventCard :card="card" />
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { IonIcon } from "@ionic/vue";
import { calendarOutline, trophyOutline } from "ionicons/icons";
import EventCard from "@/components/EventCard.vue";
import type { EventCardView, EventKind } from "@/utils/formatEvent";

const props = defineProps<{
  title: string;
  kind: EventKind;
  cards: EventCardView[];
}>();

const icon = computed(() =>
  props.kind === "league" ? calendarOutline : trophyOutline,
);
const headingId = computed(() => `bw-section-${props.kind}`);
</script>

<style scoped>
.bw-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bw-section-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  align-self: flex-start;
  padding: 6px 14px 6px 10px;
  background: var(--bw-panel);
  border-radius: 12px;
}

.bw-section-icon {
  font-size: 26px;
}

.bw-section-icon[data-category="league"] {
  color: var(--bw-league-ink);
}

.bw-section-icon[data-category="tournament"] {
  color: var(--bw-tournament-ink);
}

.bw-section-title {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  color: var(--bw-text);
}

.bw-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
