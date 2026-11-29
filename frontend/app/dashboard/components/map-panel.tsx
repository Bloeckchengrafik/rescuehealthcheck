import { delineation, forecastHours, forecastStep, formatArea, layerLabels, type ScenarioForecast } from "../data";
import type { FloodArea, MapLayerKey } from "../types";
import { ResponseMap } from "./response-map";

type Props = {
  area: FloodArea;
  hour: number;
  forecast: ScenarioForecast;
  layers: Record<MapLayerKey, boolean>;
  onHourChange: (hour: number) => void;
  onToggleLayer: (key: MapLayerKey) => void;
};

export function MapPanel({ area, hour, forecast, layers, onHourChange, onToggleLayer }: Props) {
  return (
    <section className="map-pane" aria-label="Response health map">
      <div className="map-stage">
        <ResponseMap area={area} forecast={forecast} layers={layers} />
        <div className="map-heading">
          <span className="eyebrow">Response health map</span>
          <h2>{area.name} · 72-hour outlook</h2>
          <p>{delineation.date} · {delineation.time} · AOI 01</p>
          <div className="map-metrics" aria-label="Mapped area across AOI 01">
            <span>Full AOI · {formatArea(delineation.waterKm2)} km² water</span>
            <span>{formatArea(delineation.traceKm2)} km² traces</span>
          </div>
        </div>
        <div className="layer-control" role="group" aria-label="Map layers">
          <span className="eyebrow">Map layers</span>
          {(Object.keys(layerLabels) as MapLayerKey[]).map((key) => (
            <button key={key} type="button" aria-pressed={layers[key]} onClick={() => onToggleLayer(key)}>
              <i className={key} aria-hidden="true" />{layerLabels[key]}
            </button>
          ))}
        </div>
        <div className="forecast-controls">
          {layers.projected && (
            <div className="projection-map-callout" aria-label="Displacement forecast">
              <span>Model projection · +{hour}h</span>
              <strong>{forecast.people.toLocaleString("en")} people projected to move</strong>
            </div>
          )}
          <div className="timeline-panel">
            <div className="timeline-labels"><label className="eyebrow" htmlFor="forecast-hour">Forecast timeline</label><output htmlFor="forecast-hour">+{String(hour).padStart(2, "0")}:00</output></div>
            <input id="forecast-hour" aria-label="Forecast hour" aria-valuetext={`+${hour} hours`} type="range" min="12" max={forecastHours} step={forecastStep} value={hour} onChange={(event) => onHourChange(Number(event.target.value))} />
            <div className="ticks" aria-hidden="true">{Array.from({ length: (forecastHours - 12) / forecastStep + 1 }, (_, index) => {
              const tickHour = 12 + index * forecastStep;
              return <span key={tickHour}>+{String(tickHour).padStart(2, "0")}</span>;
            })}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
