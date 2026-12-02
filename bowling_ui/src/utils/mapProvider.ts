/**
 * Map tile settings. Everything provider-specific lives here, so moving
 * to a different (e.g. paid, more polished) provider means changing
 * only this file.
 *
 * OpenStreetMap's own tile servers are free but meant for light use;
 * see https://operations.osmfoundation.org/policies/tiles/ before
 * launching publicly.
 */
export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
export const MAX_ZOOM = 19;

/** Shown before anything else is known: the continental US. */
export const DEFAULT_CENTER: [number, number] = [39.8, -98.6];
export const DEFAULT_ZOOM = 4;
/** Zoom used when centering on the user's location. */
export const USER_ZOOM = 11;
