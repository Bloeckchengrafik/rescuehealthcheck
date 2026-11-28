"use client";

import { useMemo, useState } from "react";
import { events } from "./data";
import type { MapLayerKey } from "./types";
import { DashboardHeader } from "./components/header";
import { EventsPanel } from "./components/events-panel";
import { HealthPanel } from "./components/health-panel";
import { MapPanel } from "./components/map-panel";

export function Dashboard() {
  const [selectedId, setSelectedId] = useState(events[0].id);
  const [forecast, setForecast] = useState(48);
  const [layers, setLayers] = useState<Record<MapLayerKey, boolean>>({ observed: true, projected: true, reported: true });
  const selectedEvent = useMemo(() => events.find((event) => event.id === selectedId) ?? events[0], [selectedId]);

  const toggleLayer = (key: MapLayerKey) => {
    setLayers((current) => ({ ...current, [key]: !current[key] }));
  };

  return (
    <main className="app-shell">
      <DashboardHeader />
      <section className="workspace">
        <EventsPanel selectedId={selectedId} onSelect={setSelectedId} />
        <MapPanel event={selectedEvent} forecast={forecast} layers={layers} onForecastChange={setForecast} onToggleLayer={toggleLayer} />
        <HealthPanel />
      </section>
    </main>
  );
}
