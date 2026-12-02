<template>
  <article class="bw-details" :data-category="detail.kind">
    <img
      v-if="detail.imageUrl && !imageFailed"
      class="bw-details-image"
      :src="detail.imageUrl"
      alt=""
      @error="imageFailed = true"
    />

    <div class="bw-details-body">
      <p class="bw-details-label">{{ detail.label }}</p>
      <h2 class="bw-details-name">{{ detail.name }}</h2>

      <dl class="bw-details-facts">
        <div v-if="detail.when">
          <dt>When</dt>
          <dd class="bw-details-when">{{ detail.when }}</dd>
        </div>
        <div v-if="detail.dates">
          <dt>{{ detail.datesLabel }}</dt>
          <dd class="bw-details-dates">{{ detail.dates }}</dd>
        </div>
        <div>
          <dt>Where</dt>
          <dd class="bw-details-place">
            <b>{{ detail.houseName }}</b>
            <span v-if="detail.houseAddress">{{ detail.houseAddress }}</span>
          </dd>
        </div>
      </dl>

      <p v-if="detail.description" class="bw-details-description">
        {{ detail.description }}
      </p>

      <div class="bw-details-actions">
        <template v-if="detail.registrationUrl">
          <a
            class="bw-details-button is-primary"
            :href="detail.registrationUrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            Sign up
          </a>
          <p class="bw-details-note">
            Opens {{ detail.houseName }}'s sign-up form.
          </p>
        </template>
        <p v-else class="bw-details-note">
          To sign up, ask at the front desk of {{ detail.houseName }}.
        </p>
        <a
          v-if="detail.directionsUrl"
          class="bw-details-button"
          :href="detail.directionsUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          Directions
        </a>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import type { EventDetailView } from "@/utils/formatEvent";

const props = defineProps<{ detail: EventDetailView }>();

const imageFailed = ref(false);
watch(
  () => props.detail.imageUrl,
  () => {
    imageFailed.value = false;
  },
);
</script>

<style scoped>
.bw-details {
  overflow: hidden;
  background: var(--bw-surface);
  border: 2px solid var(--bw-border);
  border-radius: 14px;
  box-shadow: var(--bw-shadow);
}

.bw-details[data-category="league"] {
  --card-tint: var(--bw-league-tint);
  --card-ink: var(--bw-league-ink);
}

.bw-details[data-category="tournament"] {
  --card-tint: var(--bw-tournament-tint);
  --card-ink: var(--bw-tournament-ink);
}

.bw-details-image {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  background: var(--card-tint);
}

.bw-details-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px 18px 22px;
}

.bw-details-body p {
  margin: 0;
}

.bw-details-label {
  align-self: flex-start;
  padding: 4px 12px;
  font-size: 16px;
  font-weight: 700;
  color: var(--card-ink);
  background: var(--card-tint);
  border-radius: 14px;
}

.bw-details-name {
  margin: 0;
  font-size: 26px;
  font-weight: 800;
  line-height: 1.2;
}

.bw-details-facts {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
}

.bw-details-facts dt {
  font-size: 16px;
  font-weight: 600;
  color: var(--bw-muted);
}

.bw-details-facts dd {
  display: flex;
  flex-direction: column;
  margin: 2px 0 0;
  font-size: 19px;
  font-weight: 600;
  line-height: 1.35;
}

.bw-details-place span {
  font-weight: 400;
  color: var(--bw-muted);
}

.bw-details-description {
  font-size: 19px;
  line-height: 1.5;
}

.bw-details-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 4px;
}

.bw-details-button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 56px;
  padding: 0 20px;
  font-size: 20px;
  font-weight: 800;
  color: var(--bw-text);
  text-decoration: none;
  background: var(--bw-surface);
  border: 2px solid var(--bw-control-border);
  border-radius: 28px;
}

.bw-details-button.is-primary {
  color: #ffffff;
  background: var(--card-ink);
  border-color: var(--card-ink);
}

.bw-details-note {
  font-size: 17px;
  color: var(--bw-muted);
  text-align: center;
}
</style>
