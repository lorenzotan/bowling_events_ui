<template>
  <ion-header class="ion-no-border">
    <ion-toolbar>
      <div class="bw-header">
        <p class="bw-today">{{ today }}</p>
        <h1 class="bw-title">What's coming up</h1>
        <slot />
      </div>
    </ion-toolbar>
  </ion-header>
</template>

<script setup lang="ts">
import { IonHeader, IonToolbar } from "@ionic/vue";
import { formatToday } from "@/utils/formatEvent";

const today = formatToday();
</script>

<style scoped>
.bw-header {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: var(--bw-content-width);
  margin: 0 auto;
  padding: 20px 20px 16px;
}

.bw-today {
  margin: 0 0 -10px;
  font-size: 17px;
  font-weight: 600;
  color: var(--bw-muted);
}

.bw-title {
  margin: 0;
  font-size: 32px;
  font-weight: 800;
  line-height: 1.15;
  color: var(--bw-text);
}
</style>
