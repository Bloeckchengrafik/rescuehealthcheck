"use client";

import { useEffect, useRef } from "react";
import {
  GeoJSONSource,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  setWorkerUrl,
} from "maplibre-gl";
import type { FeatureCollection, Point } from "geojson";
import type { MapLayerKey } from "../types";

setWorkerUrl(
  new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString(),
);

const impactAreas: FeatureCollection = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", properties: { severity: "critical" }, geometry: { type: "Polygon", coordinates: [[[29.2, 9.8], [29.45, 9.15], [30.25, 8.95], [30.55, 9.55], [30.1, 10.05], [29.2, 9.8]]] } },
    { type: "Feature", properties: { severity: "warning" }, geometry: { type: "Polygon", coordinates: [[[31.05, 8.65], [31.45, 7.9], [32.25, 7.75], [32.7, 8.35], [32.3, 8.95], [31.05, 8.65]]] } },
  ],
};

const movementCoordinates: [number, number][] = [
  [29.75, 9.25],
  [30.7, 8.75],
  [31.55, 8.15],
  [32.35, 7.85],
];

const movementRoutes: FeatureCollection = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: movementCoordinates } },
  ],
};

function movementParticles(progress: number): FeatureCollection<Point> {
  const segmentCount = movementCoordinates.length - 1;
  return {
    type: "FeatureCollection",
    features: Array.from({ length: 9 }, (_, index) => {
      const position = (progress + index / 9) % 1;
      const scaled = position * segmentCount;
      const segment = Math.min(Math.floor(scaled), segmentCount - 1);
      const local = scaled - segment;
      const from = movementCoordinates[segment];
      const to = movementCoordinates[segment + 1];
      return {
        type: "Feature",
        properties: { opacity: 0.35 + position * 0.65 },
        geometry: {
          type: "Point",
          coordinates: [
            from[0] + (to[0] - from[0]) * local,
            from[1] + (to[1] - from[1]) * local,
          ],
        },
      };
    }),
  };
}

const assistancePoints: FeatureCollection = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", properties: { name: "Bentiu PoC — Gate B", risk: "critical" }, geometry: { type: "Point", coordinates: [29.83, 9.25] } },
    { type: "Feature", properties: { name: "Malakal Transit Centre", risk: "critical" }, geometry: { type: "Point", coordinates: [31.66, 9.53] } },
    { type: "Feature", properties: { name: "Renk Reception Point", risk: "high" }, geometry: { type: "Point", coordinates: [32.78, 11.83] } },
    { type: "Feature", properties: { name: "Aweil West Hub", risk: "monitor" }, geometry: { type: "Point", coordinates: [27.4, 8.77] } },
  ],
};

const visibilityLayers: Record<MapLayerKey, string[]> = {
  observed: ["observed-impact-fill", "observed-impact-line"],
  projected: ["projected-movement", "projected-particles"],
  reported: ["reported-assistance-points"],
};

type ResponseMapProps = {
  center: [number, number];
  forecast: number;
  layers: Record<MapLayerKey, boolean>;
};

export function ResponseMap({ center, forecast, layers }: ResponseMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const projectionMarkerRef = useRef<HTMLDivElement | null>(null);
  const forecastRef = useRef(forecast);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [30.5, 8.5],
      zoom: 5.15,
      minZoom: 4,
      maxZoom: 12,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
    let animationFrame = 0;

    map.on("load", () => {
      map.addSource("impact-areas", { type: "geojson", data: impactAreas });
      map.addLayer({ id: "observed-impact-fill", type: "fill", source: "impact-areas", paint: { "fill-color": ["match", ["get", "severity"], "critical", "#b23a32", "#c47a18"], "fill-opacity": 0.17 } });
      map.addLayer({ id: "observed-impact-line", type: "line", source: "impact-areas", paint: { "line-color": ["match", ["get", "severity"], "critical", "#b23a32", "#c47a18"], "line-width": 2 } });

      map.addSource("movement-routes", { type: "geojson", data: movementRoutes });
      map.addLayer({ id: "projected-movement", type: "line", source: "movement-routes", paint: { "line-color": "#b66e12", "line-opacity": 0.45, "line-width": 3, "line-dasharray": [2, 2] } });
      map.addSource("movement-particles", { type: "geojson", data: movementParticles(0) });
      map.addLayer({
        id: "projected-particles",
        type: "circle",
        source: "movement-particles",
        paint: {
          "circle-radius": 3.5,
          "circle-color": "#b66e12",
          "circle-opacity": ["get", "opacity"],
        },
      });

      const markerElement = document.createElement("div");
      markerElement.className = "projection-map-marker";
      const callout = document.createElement("div");
      callout.className = "projection-map-callout";
      callout.innerHTML = '<span data-role="label"></span><strong data-role="value"></strong><small>Confidence 0.78 · ensemble median</small>';
      const initialForecast = forecastRef.current;
      callout.querySelector<HTMLElement>('[data-role="label"]')!.textContent =
        `Model projection · +${initialForecast}h`;
      callout.querySelector<HTMLElement>('[data-role="value"]')!.textContent =
        `≈ ${initialForecast < 36 ? "26,900" : initialForecast < 60 ? "34,600" : "41,200"} people eastbound`;
      const target = document.createElement("i");
      target.className = "projection-target";
      markerElement.append(callout, target);
      projectionMarkerRef.current = markerElement;
      new Marker({ element: markerElement, anchor: "right" })
        .setLngLat(movementCoordinates.at(-1)!)
        .addTo(map);

      const animate = (time: number) => {
        const source = map.getSource("movement-particles") as GeoJSONSource | undefined;
        source?.setData(movementParticles((time % 2200) / 2200));
        animationFrame = requestAnimationFrame(animate);
      };
      animationFrame = requestAnimationFrame(animate);

      map.addSource("assistance-points", { type: "geojson", data: assistancePoints });
      map.addLayer({
        id: "reported-assistance-points",
        type: "circle",
        source: "assistance-points",
        paint: {
          "circle-radius": 7,
          "circle-color": "#ffffff",
          "circle-stroke-width": 4,
          "circle-stroke-color": ["match", ["get", "risk"], "critical", "#b23a32", "high", "#b66e12", "#174d3a"],
        },
      });
    });

    return () => {
      cancelAnimationFrame(animationFrame);
      map.remove();
      mapRef.current = null;
      projectionMarkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    mapRef.current?.flyTo({ center, zoom: 6.2, duration: 900, essential: true });
  }, [center]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map?.isStyleLoaded()) return;
    (Object.keys(visibilityLayers) as MapLayerKey[]).forEach((key) => {
      visibilityLayers[key].forEach((layerId) => {
        if (map.getLayer(layerId)) {
          map.setLayoutProperty(layerId, "visibility", layers[key] ? "visible" : "none");
        }
      });
    });
    if (projectionMarkerRef.current) {
      projectionMarkerRef.current.hidden = !layers.projected;
    }
  }, [layers]);

  useEffect(() => {
    forecastRef.current = forecast;
    const marker = projectionMarkerRef.current;
    if (!marker) return;
    const people = forecast < 36 ? "26,900" : forecast < 60 ? "34,600" : "41,200";
    const label = marker.querySelector<HTMLElement>('[data-role="label"]');
    const value = marker.querySelector<HTMLElement>('[data-role="value"]');
    if (label) label.textContent = `Model projection · +${forecast}h`;
    if (value) value.textContent = `≈ ${people} people eastbound`;
  }, [forecast]);

  return <div ref={containerRef} className="map-canvas" aria-label="Interactive map of South Sudan" />;
}
