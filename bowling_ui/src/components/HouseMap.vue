<template>
  <div class="house-map">
    <div
      ref="container"
      class="house-map-canvas"
      role="region"
      aria-label="Map of bowling houses"
    ></div>
    <button
      type="button"
      class="house-map-locate"
      aria-label="Center on my location"
      @click="locate"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <polygon points="3 11 22 2 13 21 11 13 3 11" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { Geolocation, type Position } from "@capacitor/geolocation";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { House, MapBounds } from "@/utils/eventMap";
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  MAX_ZOOM,
  TILE_ATTRIBUTION,
  TILE_URL,
  USER_ZOOM,
} from "@/utils/mapProvider";

const props = defineProps<{
  houses: House[];
  selectedId: number | null;
}>();

const emit = defineEmits<{
  select: [id: number];
  "clear-selection": [];
  "bounds-change": [bounds: MapBounds];
}>();

const GEOLOCATION_TIMEOUT_MS = 8000;
const GEOLOCATION_MAX_AGE_MS = 5 * 60 * 1000;
const FIT_PADDING: [number, number] = [32, 32];
// Selected house on top, then houses with events, then dots.
const Z_SELECTED = 2000;
const Z_WITH_EVENTS = 1000;

const container = ref<HTMLElement | null>(null);
let map: L.Map | null = null;
let userMarker: L.Marker | null = null;
let resizeObserver: ResizeObserver | null = null;
let hasInitialView = false;
const markers = new Map<number, L.Marker>();

function markerIcon(house: House, selected: boolean): L.DivIcon {
  const count = house.events.length;
  if (count === 0) {
    return L.divIcon({
      className: "",
      html: `<div class="bw-dot${selected ? " is-selected" : ""}"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });
  }
  const tournamentsOnly = house.events.every(
    (event) => event.category.toLowerCase() === "tournament",
  );
  const classes = [
    "bw-pin",
    tournamentsOnly ? "is-tournament" : "",
    selected ? "is-selected" : "",
  ].join(" ");
  return L.divIcon({
    className: "",
    html: `<div class="${classes}"><div class="bw-pin-face">${count}</div><div class="bw-pin-stem"></div></div>`,
    iconSize: [40, 38],
    iconAnchor: [20, 38],
  });
}

function addMarker(house: House): L.Marker {
  const { id, name, latitude, longitude } = house.location;
  const marker = L.marker([latitude, longitude], { title: name, keyboard: true });
  marker.on("click", (event) => {
    L.DomEvent.stopPropagation(event);
    emit("select", id);
  });
  marker.addTo(map as L.Map);
  markers.set(id, marker);
  return marker;
}

function renderMarkers(): void {
  if (!map) return;
  const present = new Set(props.houses.map((house) => house.location.id));
  for (const [id, marker] of markers) {
    if (!present.has(id)) {
      marker.remove();
      markers.delete(id);
    }
  }
  for (const house of props.houses) {
    const id = house.location.id;
    const selected = id === props.selectedId;
    const marker = markers.get(id) ?? addMarker(house);
    marker.setIcon(markerIcon(house, selected));
    let zIndex = 0;
    if (selected) zIndex = Z_SELECTED;
    else if (house.events.length > 0) zIndex = Z_WITH_EVENTS;
    marker.setZIndexOffset(zIndex);
  }
}

function emitBounds(): void {
  if (!map) return;
  const area = map.getBounds();
  emit("bounds-change", {
    south: area.getSouth(),
    west: area.getWest(),
    north: area.getNorth(),
    east: area.getEast(),
  });
}

/** Zoom to every house with events (or every house, if none have any). */
function fitHouses(): void {
  if (!map) return;
  const withEvents = props.houses.filter((house) => house.events.length > 0);
  const shown = withEvents.length > 0 ? withEvents : props.houses;
  if (shown.length === 0) return;
  const points = shown.map(
    (house): [number, number] => [house.location.latitude, house.location.longitude],
  );
  map.fitBounds(L.latLngBounds(points), { padding: FIT_PADDING, maxZoom: USER_ZOOM });
}

function showUser(position: Position): void {
  if (!map) return;
  const point: [number, number] = [position.coords.latitude, position.coords.longitude];
  userMarker?.remove();
  userMarker = L.marker(point, {
    icon: L.divIcon({
      className: "",
      html: '<div class="bw-me"></div>',
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    }),
    interactive: false,
    zIndexOffset: Z_SELECTED + 1,
  }).addTo(map);
  map.setView(point, USER_ZOOM);
}

/** Center on the user, falling back to fitting the houses. */
/**
 * Center on the user, or fit the houses if location is unavailable or denied.
 * The Capacitor plugin asks with the native iOS prompt; in a browser it falls
 * back to navigator.geolocation.
 */
async function locate(): Promise<void> {
  try {
    showUser(
      await Geolocation.getCurrentPosition({
        timeout: GEOLOCATION_TIMEOUT_MS,
        maximumAge: GEOLOCATION_MAX_AGE_MS,
      }),
    );
  } catch {
    fitHouses();
  }
}

function setInitialView(): void {
  if (hasInitialView || props.houses.length === 0) return;
  // Fitting bounds needs the map's real size; wait until it's laid out.
  if (!map || map.getSize().y === 0) return;
  hasInitialView = true;
  // Show the houses right away; move to the user if they share a location.
  fitHouses();
  locate();
}

onMounted(() => {
  if (!container.value) return;
  map = L.map(container.value, { zoomControl: false }).setView(
    DEFAULT_CENTER,
    DEFAULT_ZOOM,
  );
  L.tileLayer(TILE_URL, { maxZoom: MAX_ZOOM, attribution: TILE_ATTRIBUTION }).addTo(map);
  map.on("moveend", emitBounds);
  map.on("click", () => emit("clear-selection"));
  // Ionic sizes the page after mount; keep Leaflet's idea of the size in step.
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => {
      map?.invalidateSize();
      setInitialView();
    });
    resizeObserver.observe(container.value);
  }
  renderMarkers();
  setInitialView();
  emitBounds();
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  map?.remove();
  map = null;
  markers.clear();
});

watch(() => [props.houses, props.selectedId], renderMarkers);
watch(() => props.houses.length, setInitialView);

defineExpose({ locate });
</script>

<style scoped>
.house-map {
  position: absolute;
  inset: 0;
}

/* Sized with width/height, not inset: Leaflet may force position: relative. */
.house-map-canvas {
  width: 100%;
  height: 100%;
  background: #0e1218;
}

.house-map-locate {
  position: absolute;
  top: 12px;
  right: 14px;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  color: var(--sb-muted);
  background: var(--sb-surface);
  border: 1px solid #242c38;
  border-radius: 10px;
  cursor: pointer;
}

.house-map-locate:hover,
.house-map-locate:focus-visible {
  color: var(--sb-accent);
  border-color: var(--sb-accent);
}

.house-map-locate svg {
  width: 18px;
  height: 18px;
}
</style>

<!-- Leaflet builds markers outside this component's template, so these
     styles can't be scoped; the bw- prefix keeps them from leaking. -->
<style>
.house-map .leaflet-container {
  font-family: var(--sb-font-body);
  background: #0e1218;
}

/* Darken the free OSM tiles to match the scoreboard theme. */
.house-map .leaflet-tile-pane {
  filter: invert(1) hue-rotate(180deg) brightness(0.78) contrast(0.92)
    saturate(0.35);
}

.house-map .leaflet-control-attribution {
  font-size: 9px;
  color: var(--sb-dim);
  background: rgba(10, 13, 18, 0.75);
}

.house-map .leaflet-control-attribution a {
  color: var(--sb-muted);
}

.bw-pin {
  --pin-color: var(--sb-accent);
  display: flex;
  flex-direction: column;
  align-items: center;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.55));
}

.bw-pin.is-tournament {
  --pin-color: var(--sb-alert);
}

.bw-pin-face {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 30px;
  height: 26px;
  padding: 0 7px;
  font-family: var(--sb-font-mono);
  font-size: 13px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--pin-color);
  background: var(--sb-surface);
  border: 1.5px solid var(--pin-color);
  border-radius: 7px;
  box-shadow: 0 0 12px color-mix(in srgb, var(--pin-color) 35%, transparent);
  transition: transform 0.15s ease;
}

.bw-pin-stem {
  width: 2px;
  height: 8px;
  background: var(--pin-color);
}

.bw-pin.is-selected .bw-pin-face {
  color: var(--sb-bg);
  background: var(--pin-color);
  transform: scale(1.15);
}

.bw-dot {
  width: 14px;
  height: 14px;
  background: #2a3340;
  border: 2px solid var(--sb-subtle);
  border-radius: 50%;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
}

.bw-dot.is-selected {
  background: var(--sb-text);
  border-color: var(--sb-text);
  transform: scale(1.3);
}

.bw-me {
  width: 16px;
  height: 16px;
  background: #4c9bff;
  border: 3px solid #fff;
  border-radius: 50%;
  box-shadow:
    0 0 0 6px rgba(76, 155, 255, 0.25),
    0 1px 4px rgba(0, 0, 0, 0.5);
}

@media (prefers-reduced-motion: reduce) {
  .bw-pin-face {
    transition: none;
  }
}
</style>
