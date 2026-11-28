import { layerLabels } from "../data";
import type { EventItem, MapLayerKey } from "../types";
import { ResponseMap } from "./response-map";

type MapPanelProps = {
  event: EventItem;
  forecast: number;
  layers: Record<MapLayerKey, boolean>;
  onForecastChange: (value: number) => void;
  onToggleLayer: (key: MapLayerKey) => void;
};

export function MapPanel({ event, forecast, layers, onForecastChange, onToggleLayer }: MapPanelProps) {
  return (
    <section className="map-pane" aria-label="Response health map">
      <div className="map-stage">
        <ResponseMap center={event.center} forecast={forecast} layers={layers} />
        <div className="map-heading"><div><span className="eyebrow">Response health map</span><h2>{event.outlook}</h2></div></div>
        <div className="layer-control" aria-label="Map layers">
          <span className="eyebrow">Map layers</span>
          {(Object.keys(layerLabels) as MapLayerKey[]).map((key) => (
            <button key={key} type="button" className={!layers[key] ? "disabled" : ""} onClick={() => onToggleLayer(key)} aria-pressed={layers[key]}><i className={key} />{layerLabels[key]}</button>
          ))}
        </div>
        <div className="timeline-panel">
          <div className="timeline-labels"><span className="eyebrow">Forecast timeline</span><output>+{String(forecast).padStart(2, "0")}:00</output></div>
          <input aria-label="Forecast hour" type="range" min="0" max="72" step="6" value={forecast} onChange={(changeEvent) => onForecastChange(Number(changeEvent.target.value))} />
          <div className="ticks" aria-hidden="true">{Array.from({ length: 13 }, (_, index) => <span key={index}>+{String(index * 6).padStart(2, "0")}</span>)}</div>
        </div>
      </div>
    </section>
  );
}
