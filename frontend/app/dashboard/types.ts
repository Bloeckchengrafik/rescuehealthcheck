export type Coordinates = [number, number];
export type MapLayerKey = "water" | "trace" | "projected" | "help";
export type Service = "shelter" | "medical";

export type FloodArea = {
  id: string;
  name: string;
  location: string;
  center: Coordinates;
  zoom: number;
  bounds?: [Coordinates, Coordinates];
};

export type Camp = {
  name: string;
  area: string;
  coordinates: Coordinates;
  current: number;
  demandAt72h: number;
  services: { type: Service; capacity: number }[];
};
