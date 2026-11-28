import { serviceLabels, type ScenarioForecast } from "../data";

export function HealthPanel({ forecast, hour }: { forecast: ScenarioForecast; hour: number }) {
  const camps = forecast.camps.map((camp) => ({
    ...camp,
    shortfallRatio: camp.services.reduce((largest, service) => Math.max(largest, service.shortfall / service.capacity), 0),
  })).sort((a, b) => b.shortfallRatio - a.shortfallRatio);
  const gapCount = camps.flatMap((camp) => camp.services).filter((service) => service.shortfall > 0).length;

  return (
    <aside className="health-pane" aria-label="Help point capacity">
      <div className="pane-heading">
        <div><span className="eyebrow">Health checks</span><h2>Help Points by urgency</h2></div>
        <span className={`counter ${gapCount ? "danger" : ""}`}>{gapCount} {gapCount === 1 ? "gap" : "gaps"}</span>
      </div>
      <p className="pane-description">Projected demand and capacity at +{hour}h</p>
      <div className="health-list">
        {camps.map((camp, index) => (
          <article className="health-row" key={camp.name}>
            <div className="health-title">
              <strong><span>#{index + 1}</span>{camp.name}</strong>
              <b className={camp.shortfallRatio ? "risk-high" : "risk-monitor"}>{camp.shortfallRatio ? "Capacity gap" : "Available"}</b>
            </div>
            {camp.services.map((service) => (
              <div className="camp-service" key={service.type}>
                <div className="capacity-labels"><strong>{serviceLabels[service.type]}</strong><span>{service.projected} / {service.capacity}</span></div>
                <div className="capacity-track" aria-hidden="true"><i className={service.shortfall ? "risk-bg-critical" : "risk-bg-monitor"} style={{ width: `${Math.min(service.projected / service.capacity * 100, 100)}%` }} /></div>
                {service.shortfall > 0 && <div className="shortages">{service.shortfall} {service.type === "shelter" ? "places" : "visits"} short</div>}
              </div>
            ))}
          </article>
        ))}
      </div>
    </aside>
  );
}
