<template>
  <article class="bw-card" :data-category="card.kind">
    <div class="bw-card-badge" aria-hidden="true">
      <span v-if="card.badge.top" class="bw-card-badge-top">{{ card.badge.top }}</span>
      <span class="bw-card-badge-main">{{ card.badge.main }}</span>
      <span v-if="card.badge.bottom" class="bw-card-badge-bottom">{{ card.badge.bottom }}</span>
    </div>
    <div class="bw-card-body">
      <h3 class="bw-card-name">{{ card.name }}</h3>
      <p v-if="card.time" class="bw-card-time">{{ card.time }}</p>
      <p class="bw-card-place">{{ card.place }}</p>
      <p v-if="card.season" class="bw-card-season">{{ card.season }}</p>
    </div>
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

.bw-card-badge-top,
.bw-card-badge-bottom {
  font-size: 16px;
  font-weight: 600;
  color: var(--card-ink);
}

.bw-card-badge-main {
  font-size: 28px;
  font-weight: 800;
  line-height: 1.1;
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

.bw-card-time {
  font-size: 19px;
  font-weight: 600;
}

.bw-card-place {
  font-size: 18px;
  color: var(--bw-muted);
}

.bw-card-season {
  font-size: 16px;
  font-weight: 600;
  color: var(--bw-league-ink);
}
</style>
