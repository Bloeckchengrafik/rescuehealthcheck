import type { Camp, Coordinates, FloodArea, MapLayerKey, Service } from "./types";

export const sourceUrl = "https://mapping.emergency.copernicus.eu/activations/EMSR773/";
export const dataPath = "/flood-data/valencia";
export const floodAreas: [FloodArea, ...FloodArea[]] = [
  { id: "horta-sud", name: "L’Horta Sud", location: "Valencia province · Overview", center: [-0.411, 39.418], zoom: 10.35 },
  { id: "paiporta-picanya", name: "Paiporta–Picanya", location: "Western L’Horta Sud", center: [-0.435, 39.428], zoom: 12 },
  { id: "catarroja-albal", name: "Catarroja–Albal", location: "Southern L’Horta Sud", center: [-0.397, 39.401], zoom: 12 },
  { id: "aldaia-xirivella", name: "Aldaia–Xirivella", location: "Northwestern L’Horta Sud", center: [-0.448, 39.460], zoom: 11.8 },
  {
    id: "alberic-sueca",
    name: "Alberic–Sueca",
    location: "Lower Xúquer · La Ribera",
    center: [-0.418, 39.162],
    zoom: 10.9,
    bounds: [[-0.533, 39.107], [-0.298, 39.218]],
  },
];

export const riberaPlaces: Record<"alberic" | "alzira" | "algemesi" | "sueca", { name: string; center: Coordinates }> = {
  alberic: { name: "Alberic", center: [-0.521, 39.117] },
  alzira: { name: "Alzira", center: [-0.440, 39.152] },
  algemesi: { name: "Algemesí", center: [-0.437, 39.190] },
  sueca: { name: "Sueca", center: [-0.311, 39.202] },
};

// Observation time and AOI-wide areas reported by the Copernicus delineation map.
export const delineation = {
  date: "31 Oct",
  time: "18:02 UTC",
  sensor: "Sentinel-1/2 · Landsat 8",
  waterKm2: 156.334,
  traceKm2: 374.735,
};

export const layerLabels: Record<MapLayerKey, string> = {
  water: "Observed floodwater",
  trace: "Flood traces",
  projected: "Projected movement",
  help: "Help points",
};

export const serviceLabels: Record<Service, string> = { shelter: "Shelter", medical: "Medical help" };

const camps: Camp[] = [
  { name: "Torrent relief hub", area: "West corridor", coordinates: [-0.487, 39.435], current: 95, demandAt72h: 365, services: [{ type: "shelter", capacity: 255 }, { type: "medical", capacity: 80 }] },
  { name: "Picassent shelter", area: "South corridor", coordinates: [-0.466, 39.365], current: 75, demandAt72h: 290, services: [{ type: "shelter", capacity: 195 }] },
  { name: "València west clinic", area: "North corridor", coordinates: [-0.419, 39.476], current: 45, demandAt72h: 220, services: [{ type: "medical", capacity: 65 }] },
  { name: "Alberic shelter", area: "Lower Xúquer", coordinates: riberaPlaces.alberic.center, current: 30, demandAt72h: 110, services: [{ type: "shelter", capacity: 100 }] },
  { name: "Alzira relief hub", area: "Lower Xúquer", coordinates: riberaPlaces.alzira.center, current: 60, demandAt72h: 200, services: [{ type: "shelter", capacity: 165 }, { type: "medical", capacity: 60 }] },
  { name: "Algemesí medical point", area: "Lower Xúquer", coordinates: riberaPlaces.algemesi.center, current: 35, demandAt72h: 145, services: [{ type: "medical", capacity: 40 }] },
  { name: "Sueca reception point", area: "Lower Xúquer", coordinates: riberaPlaces.sueca.center, current: 45, demandAt72h: 235, services: [{ type: "shelter", capacity: 175 }, { type: "medical", capacity: 80 }] },
];

const paths: [Coordinates, Coordinates, Coordinates, Coordinates][] = [
  [[-0.417, 39.423], [-0.444, 39.427], [-0.467, 39.431], camps[0].coordinates],
  [[-0.400, 39.405], [-0.419, 39.390], [-0.445, 39.374], camps[1].coordinates],
  [[-0.388, 39.444], [-0.400, 39.451], [-0.413, 39.463], camps[2].coordinates],
  [riberaPlaces.alberic.center, riberaPlaces.alzira.center, [-0.381, 39.200], riberaPlaces.sueca.center],
  [[-0.449, 39.122], [-0.472, 39.149], [-0.461, 39.175], riberaPlaces.algemesi.center],
];

export const forecastHours = 72;
export const forecastStep = 6;
const peopleAtCheckpoints = [0, 280, 560, 805];
const riberaPeopleAtCheckpoints = [0, 90, 205, 330];

export function scenarioForecast(hour: number) {
  const interval = Math.min(Math.floor(hour / 24), 2);
  const fraction = (hour - interval * 24) / 24;
  const start = peopleAtCheckpoints[interval] + riberaPeopleAtCheckpoints[interval];
  const end = peopleAtCheckpoints[interval + 1] + riberaPeopleAtCheckpoints[interval + 1];
  const people = Math.round(start + (end - start) * fraction);
  const routes = paths.map((path) => {
    const route = path.slice(0, interval + 1);
    if (fraction > 0) {
      const [x, y] = path[interval];
      const [nextX, nextY] = path[interval + 1];
      route.push([x + (nextX - x) * fraction, y + (nextY - y) * fraction]);
    }
    return route;
  });
  const campsAtHour = camps.map((camp) => {
    const demand = Math.round(camp.current + (camp.demandAt72h - camp.current) * hour / forecastHours);
    const services = camp.services.map(({ type, capacity }) => {
      const projected = type === "medical" ? Math.round(demand * 0.35) : demand;
      return { type, capacity, projected, shortfall: Math.max(0, projected - capacity) };
    });
    return { name: camp.name, area: camp.area, coordinates: camp.coordinates, services };
  });
  return { people, routes, camps: campsAtHour };
}

export type ScenarioForecast = ReturnType<typeof scenarioForecast>;

export function formatArea(area: number) {
  return area.toFixed(1);
}
