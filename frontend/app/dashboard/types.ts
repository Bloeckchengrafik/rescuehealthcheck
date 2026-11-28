export type Risk = "critical" | "high" | "elevated" | "monitor";
export type MapLayerKey = "observed" | "projected" | "reported";

export type EventItem = {
  id: string;
  type: string;
  title: string;
  location: string;
  detected: string;
  status: string;
  risk: Risk;
  outlook: string;
  center: [number, number];
};

export type HealthCheck = {
  rank: number;
  name: string;
  risk: Risk;
  current: string;
  projected: string;
  eta: string;
  utilization: number;
  shortages: string[];
};
