import { delineation, floodAreas, sourceUrl } from "../data";
import type { FloodArea } from "../types";

type Props = {
  selectedArea: FloodArea;
  onSelect: (area: FloodArea) => void;
};

export function EventsPanel({ selectedArea, onSelect }: Props) {
  return (
    <aside className="events-pane" aria-label="Events">
      <div className="pane-heading">
        <div><span className="eyebrow">Events</span><h1>Observed signals</h1></div>
        <span className="counter">{floodAreas.length} areas</span>
      </div>
      <p className="pane-description">Valencia floods · <a href={sourceUrl} target="_blank" rel="noreferrer">Copernicus EMSR773</a></p>
      <div className="event-list" role="group" aria-label="Flood areas">
        {floodAreas.map((area) => (
          <button
            key={area.id}
            type="button"
            className={`event-row ${selectedArea.id === area.id ? "selected" : ""}`}
            aria-pressed={selectedArea.id === area.id}
            onClick={() => onSelect(area)}
          >
            <span className="event-topline">
              <span className="event-type"><i aria-hidden="true" />Flood</span>
              <span className="event-area">Delineation</span>
            </span>
            <strong>{area.name}</strong>
            <span className="event-location">{area.location}</span>
          </button>
        ))}
      </div>
      <p className="pane-description">{delineation.date} · {delineation.time} · {delineation.sensor}</p>
      <div className="source-legend">
        <span className="eyebrow">Source legend</span>
        <div><span><i className="water" aria-hidden="true" />Observed</span><span><i className="help" aria-hidden="true" />Help Point</span><span><i className="projected" aria-hidden="true" />Modelled</span></div>
      </div>
    </aside>
  );
}
