import type { EventItem, HealthCheck, Risk } from "./types";

export const events: EventItem[] = [
  { id: "white-nile", type: "Flood", title: "White Nile flood expansion", location: "Malakal · Upper Nile, SSD", detected: "Detected 06:20 UTC", status: "Model ready", risk: "critical", outlook: "White Nile flood · 72-hour outlook", center: [31.66, 9.53] },
  { id: "sudd", type: "Flood", title: "Sudd wetland overflow", location: "Rubkona · Unity, SSD", detected: "Detected 04:55 UTC", status: "Processing", risk: "high", outlook: "Sudd overflow · 72-hour outlook", center: [29.68, 9.26] },
  { id: "route", type: "Conflict", title: "Route disruption reports", location: "Renk · Upper Nile, SSD", detected: "Reported 03:14 UTC", status: "Fused", risk: "elevated", outlook: "Renk access routes · 72-hour outlook", center: [32.78, 11.83] },
  { id: "water", type: "Drought", title: "Water stress anomaly", location: "Aweil · N. Bahr el Ghazal", detected: "Observed 18:40 UTC", status: "Validating", risk: "monitor", outlook: "Aweil water stress · 72-hour outlook", center: [27.4, 8.77] },
];

export const healthChecks: HealthCheck[] = [
  { rank: 1, name: "Bentiu PoC — Gate B", risk: "critical", current: "4,820", projected: "6,910", eta: "+48h", utilization: 86, shortages: ["Water −38%", "Shelter −21%"] },
  { rank: 2, name: "Malakal Transit Centre", risk: "high", current: "2,140", projected: "3,480", eta: "+36h", utilization: 73, shortages: ["Food −18%", "Medical −12%"] },
  { rank: 3, name: "Renk Reception Point", risk: "high", current: "3,060", projected: "4,120", eta: "+24h", utilization: 78, shortages: ["Water −16%", "Sanitation −9%"] },
  { rank: 4, name: "Aweil West Hub", risk: "monitor", current: "1,280", projected: "1,610", eta: "+72h", utilization: 56, shortages: ["Fuel −7%", "No breach <72h"] },
];

export const riskLabel: Record<Risk, string> = {
  critical: "Critical",
  high: "High",
  elevated: "Elevated",
  monitor: "Monitor",
};

export const layerLabels = {
  observed: "Observed flood extent",
  projected: "Projected displacement",
  reported: "Reported assistance points",
} as const;
