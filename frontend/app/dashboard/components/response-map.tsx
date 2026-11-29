"use client";

import { useEffect, useRef, useState } from "react";
import { Map as MapLibreMap, Marker, NavigationControl, setWorkerUrl, type GeoJSONSource, type StyleSpecification } from "maplibre-gl";
import type { FeatureCollection, LineString, Point } from "geojson";
import { dataPath, floodAreas, riberaPlaces, type ScenarioForecast } from "../data";
import type { Coordinates, FloodArea, MapLayerKey } from "../types";

setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());

const empty: FeatureCollection = { type: "FeatureCollection", features: [] };
const visibilityLayers: Record<MapLayerKey, string[]> = {
  water: ["observed-water"],
  trace: ["flood-trace"],
  projected: ["movement-casing", "movement", "movement-arrows", "movement-end"],
  help: ["help-points"],
};

const waterColor = "#2587bb";
const traceColor = "#885aae";
const movementColor = "#ab641e";
const helpColor = "#176853";

const fallbackStyle: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: "base", type: "background", paint: { "background-color": "#edf0e9" } }],
};

const places: { name: string; center: Coordinates; city?: boolean }[] = [
  { name: "València", center: [-0.3763, 39.4699], city: true },
  { name: "Torrent", center: [-0.465, 39.443] },
  { name: "Paiporta", center: [-0.424, 39.414] },
  { name: "Catarroja", center: [-0.398, 39.401] },
  { name: "Picassent", center: [-0.466, 39.356] },
  { name: "L’Albufera", center: [-0.327, 39.347] },
  ...Object.values(riberaPlaces),
];

async function loadBasemap(signal: AbortSignal): Promise<StyleSpecification> {
  try {
    const response = await fetch("https://tiles.openfreemap.org/styles/positron", {
      signal: AbortSignal.any([signal, AbortSignal.timeout(2500)]),
    });
    if (response.ok) return await response.json();
  } catch {
    // The local overlays also work without a basemap connection.
  }
  return fallbackStyle;
}

function movementFeatures(forecast: ScenarioForecast): FeatureCollection<LineString | Point> {
  return {
    type: "FeatureCollection",
    features: forecast.routes.flatMap((route) => {
      if (route.length < 2) return [];
      return [
        { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: route } },
        { type: "Feature", properties: {}, geometry: { type: "Point", coordinates: route[route.length - 1] } },
      ];
    }),
  };
}

function helpFeatures(forecast: ScenarioForecast): FeatureCollection<Point> {
  return {
    type: "FeatureCollection",
    features: forecast.camps.map((camp) => ({
      type: "Feature",
      properties: { name: camp.name, hasGap: camp.services.some((service) => service.shortfall > 0) },
      geometry: { type: "Point", coordinates: camp.coordinates },
    })),
  };
}

function addMovementArrow(map: MapLibreMap) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const context = canvas.getContext("2d");
  if (!context) return;

  context.scale(2, 2);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  context.moveTo(4, 2.5);
  context.lineTo(8, 6);
  context.lineTo(4, 9.5);
  context.strokeStyle = "#fffef9";
  context.lineWidth = 4;
  context.stroke();
  context.strokeStyle = movementColor;
  context.lineWidth = 2;
  context.stroke();
  map.addImage("movement-arrow", context.getImageData(0, 0, 24, 24), { pixelRatio: 2 });
}

function addLayers(map: MapLibreMap) {
  addMovementArrow(map);
  map.addSource("aoi", { type: "geojson", data: `${dataPath}/area-of-interest.geojson` });
  map.addSource("delineation", {
    type: "geojson", data: `${dataPath}/oct31-observed.geojson`, attribution: "Copernicus EMS · EMSR773",
  });
  map.addSource("movement", { type: "geojson", data: empty });
  map.addSource("help-points", { type: "geojson", data: empty });
  map.addLayer({ id: "aoi", type: "line", source: "aoi", paint: { "line-color": "#84978f", "line-dasharray": [3, 3], "line-opacity": 0.65 } });
  map.addLayer({
    id: "flood-trace", type: "fill", source: "delineation", filter: ["==", ["get", "notation"], "Flood trace"],
    paint: { "fill-color": traceColor, "fill-opacity": 0.50, "fill-outline-color": "#7c519a" },
  });
  map.addLayer({
    id: "observed-water", type: "fill", source: "delineation", filter: ["==", ["get", "notation"], "Flooded area"],
    paint: { "fill-color": waterColor, "fill-opacity": 0.65, "fill-outline-color": "#2277a2" },
  });
  map.addLayer({
    id: "movement-casing", type: "line", source: "movement",
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": "#fffef9", "line-width": 7 },
  });
  map.addLayer({
    id: "movement", type: "line", source: "movement",
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": movementColor, "line-width": 3.5 },
  });
  map.addLayer({
    id: "movement-arrows", type: "symbol", source: "movement",
    layout: {
      "symbol-placement": "line", "symbol-spacing": 55, "icon-image": "movement-arrow",
      "icon-rotation-alignment": "map", "icon-keep-upright": false, "icon-allow-overlap": true,
    },
  });
  map.addLayer({
    id: "movement-end", type: "circle", source: "movement", filter: ["==", ["geometry-type"], "Point"],
    paint: { "circle-radius": 4, "circle-color": movementColor, "circle-stroke-width": 2, "circle-stroke-color": "#fffef9" },
  });
  map.addLayer({
    id: "help-points", type: "circle", source: "help-points",
    paint: {
      "circle-radius": 6, "circle-color": ["case", ["get", "hasGap"], "#b64837", helpColor],
      "circle-stroke-width": 2, "circle-stroke-color": "#fffef9",
    },
  });
}

type Props = {
  area: FloodArea;
  forecast: ScenarioForecast;
  layers: Record<MapLayerKey, boolean>;
};

export function ResponseMap({ area, forecast, layers }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState<MapLibreMap | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const controller = new AbortController();
    let map: MapLibreMap | undefined;
    const markers: Marker[] = [];

    async function initialize() {
      const style = await loadBasemap(controller.signal);
      if (controller.signal.aborted || !element) return;
      try {
        const activeMap = new MapLibreMap({
          container: element, style, center: floodAreas[0].center, zoom: floodAreas[0].zoom, minZoom: 7, maxZoom: 14,
          dragRotate: false, pitchWithRotate: false, attributionControl: { compact: true },
        });
        map = activeMap;
        activeMap.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
        activeMap.once("style.load", () => {
          addLayers(activeMap);
          if (style === fallbackStyle) {
            for (const place of places) {
              const label = document.createElement("span");
              label.className = place.city ? "map-place city" : "map-place";
              label.textContent = place.name;
              markers.push(new Marker({ element: label }).setLngLat(place.center).addTo(activeMap));
            }
          }
          setReady(activeMap);
        });
      } catch {
        setFailed(true);
      }
    }

    void initialize();
    return () => {
      controller.abort();
      markers.forEach((marker) => marker.remove());
      map?.remove();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (area.bounds) {
      ready.fitBounds(area.bounds, { padding: { top: 124, right: 28, bottom: 145, left: 28 }, maxZoom: area.zoom, duration: 550 });
      return;
    }
    ready.easeTo({ center: area.center, zoom: area.zoom, duration: 550 });
  }, [area, ready]);

  useEffect(() => {
    ready?.getSource<GeoJSONSource>("movement")?.setData(movementFeatures(forecast));
    ready?.getSource<GeoJSONSource>("help-points")?.setData(helpFeatures(forecast));
  }, [forecast, ready]);

  useEffect(() => {
    if (!ready) return;
    for (const key of Object.keys(visibilityLayers) as MapLayerKey[]) {
      for (const layer of visibilityLayers[key]) {
        ready.setLayoutProperty(layer, "visibility", layers[key] ? "visible" : "none");
      }
    }
  }, [layers, ready]);

  return (
    <>
      <div ref={container} className="map-canvas" aria-label="Map of observed flooding and projected movement south of València" />
      {!ready && <p className="map-status" role="status">{failed ? "Interactive map unavailable. Observation data is shown below." : "Loading map…"}</p>}
    </>
  );
}
