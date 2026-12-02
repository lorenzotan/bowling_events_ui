<template>
  <article class="bw-card" :data-category="card.kind">
    <div class="bw-card-badge" aria-hidden="true">
      <span v-if="card.badge.weekday" class="bw-card-badge-small">{{ card.badge.weekday }}</span>
      <span class="bw-card-badge-day">{{ card.badge.day }}</span>
      <span v-if="card.badge.month" class="bw-card-badge-small">{{ card.badge.month }}</span>
    </div>
    <div class="bw-card-body">
      <h2 class="bw-card-name">{{ card.name }}</h2>
      <p v-if="card.when" class="bw-card-when">{{ card.when }}</p>
      <p class="bw-card-place">{{ card.place }}</p>
    </div>
    <span class="bw-card-more" aria-hidden="true">›</span>
  </article>
</template>

<script setup lang="ts">
import type { EventCardView } from "@/utils/formatEvent";

defineProps<{ card: EventCardView }>();
</script>

<style scoped>
.bw-card {
  display: flex;
  align-items: stretch;
  overflow: hidden;
  background: var(--bw-surface);
  border: 2px solid var(--bw-border);
  border-radius: 14px;
  box-shadow: var(--bw-shadow);
  cursor: pointer;
}

.bw-card:focus-visible {
  outline: 3px solid var(--card-ink);
  outline-offset: 2px;
}

.bw-card[data-category="league"] {
  --card-tint: var(--bw-league-tint);
  --card-ink: var(--bw-league-ink);
}

.bw-card[data-category="tournament"] {
  --card-tint: var(--bw-tournament-tint);
  --card-ink: var(--bw-tournament-ink);
}

.bw-card-badge {
  flex: 0 0 84px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 14px 0;
  background: var(--card-tint);
}

.bw-card-badge-small {
  font-size: 16px;
  font-weight: 600;
  color: var(--card-ink);
}

.bw-card-badge-day {
  font-size: 30px;
  font-weight: 800;
  line-height: 1;
  color: var(--bw-text);
}

.bw-card-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px;
}

.bw-card-body p {
  margin: 0;
}

.bw-card-name {
  margin: 0;
  font-size: 21px;
  font-weight: 800;
  line-height: 1.2;
}

.bw-card-when {
  font-size: 19px;
  font-weight: 600;
}

.bw-card-more {
  display: flex;
  align-items: center;
  padding: 0 16px 0 4px;
  font-size: 32px;
  font-weight: 600;
  color: var(--bw-muted);
}

.bw-card-place {
  font-size: 18px;
  color: var(--bw-muted);
}
</style>
