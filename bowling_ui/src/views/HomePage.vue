<template>
  <ion-page>
    <AppHeader>
      <EventFilter v-model="filter" />
    </AppHeader>
    <ion-content :fullscreen="true" class="bw-lanes">
      <div class="bw-content">
        <p v-if="status === 'loading'" class="bw-message" role="status">
          Loading events…
        </p>
        <div v-else-if="status === 'error'" class="bw-message" role="alert">
          <p>We couldn't load the events. Please check your connection.</p>
          <button type="button" class="bw-retry" @click="load">Try again</button>
        </div>
        <p v-else-if="events.length === 0" class="bw-message">
          No events are scheduled yet.
        </p>
        <p v-else-if="cards.length === 0" class="bw-message">
          {{ emptyFilterMessage }}
        </p>
        <ul v-else class="bw-list">
          <li v-for="card in cards" :key="card.id">
            <EventCard :card="card" />
          </li>
        </ul>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted } from "vue";
import { IonPage, IonContent } from "@ionic/vue";
import AppHeader from "@/components/AppHeader.vue";
import EventCard from "@/components/EventCard.vue";
import EventFilter from "@/components/EventFilter.vue";
import { useEvents } from "@/composables/useEvents";

const { events, status, filter, cards, load } = useEvents();

const emptyFilterMessage = computed(() =>
  filter.value === "league"
    ? "No leagues are scheduled yet."
    : "No tournaments are scheduled yet.",
);

onMounted(load);
</script>

<style scoped>
.bw-lanes {
  --background: var(--bw-lane-color) url("@/assets/lane.svg") center top /
    390px auto repeat;
}

.bw-content {
  max-width: var(--bw-content-width);
  margin: 0 auto;
  padding: 18px 16px 32px;
}

.bw-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.bw-message {
  margin: 8px 0 0;
  padding: 28px 20px;
  font-size: 20px;
  line-height: 1.4;
  text-align: center;
  color: var(--bw-text);
  background: var(--bw-surface);
  border: 2px solid var(--bw-border);
  border-radius: 14px;
}

.bw-message p {
  margin: 0;
}

.bw-retry {
  min-height: 52px;
  margin-top: 18px;
  padding: 0 28px;
  font: inherit;
  font-weight: 700;
  color: #ffffff;
  background: var(--bw-league-ink);
  border: none;
  border-radius: 26px;
  cursor: pointer;
}
</style>
