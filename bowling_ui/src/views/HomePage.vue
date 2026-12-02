<template>
  <ion-page>
    <AppHeader>
      <EventFilter v-model="filter" />
      <DateFilter :model-value="dateRange" @update:model-value="setDateRange" />
    </AppHeader>

    <ion-content :scroll-y="false">
      <HouseMap
        :houses="houses"
        :selected-id="selectedHouse?.location.id ?? null"
        @select="onSelectHouse"
        @clear-selection="selectHouse(null)"
        @bounds-change="setBounds"
      />
    </ion-content>

    <EventSheet
      ref="sheet"
      :cards="cards"
      :house="selectedHouse"
      :status="status"
      :is-filtered="isFiltered"
      :detail="eventDetail"
      @clear-selection="selectHouse(null)"
      @select-event="selectEvent"
      @close-event="selectEvent(null)"
      @retry="load"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { IonContent, IonPage } from "@ionic/vue";
import AppHeader from "@/components/AppHeader.vue";
import DateFilter from "@/components/DateFilter.vue";
import EventFilter from "@/components/EventFilter.vue";
import EventSheet from "@/components/EventSheet.vue";
import HouseMap from "@/components/HouseMap.vue";
import { useEventMap } from "@/composables/useEventMap";

const {
  status,
  load,
  filter,
  dateRange,
  setDateRange,
  isFiltered,
  houses,
  selectedHouse,
  selectHouse,
  cards,
  eventDetail,
  selectEvent,
  setBounds,
} = useEventMap();

const sheet = ref<InstanceType<typeof EventSheet> | null>(null);

function onSelectHouse(id: number): void {
  selectHouse(id);
  sheet.value?.reveal();
}

onMounted(load);
</script>
