import axios from "axios";

/**
 * Set VITE_API_BASE_URL at build time (e.g. in .env.local) to point the
 * app at another API. A phone can't reach the dev machine's "localhost".
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1",
});

export interface Location {
  id: number;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  /** Null until the API has geocoded the address. */
  latitude: number | null;
  longitude: number | null;
}

export interface Event {
  id: number;
  name: string;
  category: string;
  start_date: string | null;
  end_date: string | null;
  game_day: string | null;
  game_time: string | null;
  /** The house's sign-up form; for a league site, not league-specific. */
  registration_url: string | null;
  /** The source's finer type, e.g. "casual", "vegas", "senior". */
  subcategory: string | null;
  description: string | null;
  image_url: string | null;
  location_id: number | null;
  location: Location | null;
}

export async function getEvents(): Promise<Event[]> {
  const { data } = await api.get<Event[]>("/events/");
  return data;
}

export async function getLocations(): Promise<Location[]> {
  const { data } = await api.get<Location[]>("/locations/");
  return data;
}
