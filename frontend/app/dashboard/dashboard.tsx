"use client";

import { useMemo, useState } from "react";
import { floodAreas, scenarioForecast } from "./data";
import type { MapLayerKey } from "./types";
import { DashboardHeader } from "./components/header";
import { EventsPanel } from "./components/events-panel";
import { HealthPanel } from "./components/health-panel";
import { MapPanel } from "./components/map-panel";

const initialLayers: Record<MapLayerKey, boolean> = {
  water: true, trace: true, projected: true, help: true,
};

export function Dashboard() {
  const [selectedArea, setSelectedArea] = useState(floodAreas[0]);
  const [hour, setHour] = useState(48);
  const [layers, setLayers] = useState(initialLayers);
  const forecast = useMemo(() => scenarioForecast(hour), [hour]);

  return (
    <main className="app-shell">
      <DashboardHeader />
      <section className="workspace">
        <EventsPanel selectedArea={selectedArea} onSelect={setSelectedArea} />
        <MapPanel
          area={selectedArea}
          forecast={forecast}
          hour={hour}
          layers={layers}
          onHourChange={setHour}
          onToggleLayer={(key) => setLayers((current) => ({ ...current, [key]: !current[key] }))}
        />
        <HealthPanel forecast={forecast} hour={hour} />
      </section>
    </main>
  );
}
