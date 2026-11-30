<template>
  <ion-page>
    <AppHeader />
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
        <template v-else>
          <EventSection
            v-if="tournaments.length"
            title="Tournaments"
            kind="tournament"
            :cards="tournaments"
          />
          <EventSection
            v-if="leagues.length"
            title="Weekly leagues"
            kind="league"
            :cards="leagues"
          />
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { IonPage, IonContent } from "@ionic/vue";
import AppHeader from "@/components/AppHeader.vue";
import EventSection from "@/components/EventSection.vue";
import { useEvents } from "@/composables/useEvents";

const { events, status, tournaments, leagues, load } = useEvents();

onMounted(load);
</script>

<style scoped>
.bw-lanes {
  --background: var(--bw-lane-color) url("@/assets/lane.svg") center top /
    390px auto repeat;
}

.bw-content {
  display: flex;
  flex-direction: column;
  gap: 28px;
  max-width: var(--bw-content-width);
  margin: 0 auto;
  padding: 16px 16px 32px;
}

.bw-message {
  margin: 24px 0 0;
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
