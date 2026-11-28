import { events, riskLabel } from "../data";

type EventsPanelProps = {
  selectedId: string;
  onSelect: (id: string) => void;
};

export function EventsPanel({ selectedId, onSelect }: EventsPanelProps) {
  return (
    <aside className="events-pane" aria-label="Events">
      <div className="pane-heading"><div><span className="eyebrow">Events</span><h1>Observed signals</h1></div><span className="counter">4 open</span></div>
      <p className="pane-description">Latest validated observations and field reports.</p>
      <div className="event-list">
        {events.map((event) => (
          <button key={event.id} type="button" className={`event-row ${selectedId === event.id ? "selected" : ""}`} onClick={() => onSelect(event.id)} aria-pressed={selectedId === event.id}>
            <span className="event-topline"><span className={`event-type risk-${event.risk}`}><i />{event.type}</span><span className={`risk-label risk-${event.risk}`}>{riskLabel[event.risk]}</span></span>
            <strong>{event.title}</strong><span className="event-location">{event.location}</span>
            <span className="event-meta"><span>{event.detected}</span><b>{event.status}</b></span>
          </button>
        ))}
      </div>
      <div className="source-legend"><span className="eyebrow">Source legend</span><div><span><i className="observed" />Observed</span><span><i className="reported" />Reported</span><span><i className="modelled" />Modelled</span></div></div>
    </aside>
  );
}
