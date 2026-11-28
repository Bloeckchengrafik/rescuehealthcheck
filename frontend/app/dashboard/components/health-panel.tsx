import { healthChecks, riskLabel } from "../data";

export function HealthPanel() {
  return (
    <aside className="health-pane" aria-label="Assistance point health checks">
      <div className="pane-heading"><div><span className="eyebrow">Health checks</span><h2>Assistance points by urgency</h2></div><span className="counter danger">8 flags</span></div>
      <p className="pane-description">Projected capacity breach, earliest first.</p>
      <div className="health-list">
        {healthChecks.map((item) => (
          <article className="health-row" key={item.rank}>
            <div className="health-title"><strong><span>#{item.rank}</span>{item.name}</strong><b className={`risk-${item.risk}`}>{riskLabel[item.risk]}</b></div>
            <div className="capacity-labels"><span>{item.current} current</span><span>{item.projected} projected {item.eta}</span></div>
            <div className="capacity-track"><i className={`risk-bg-${item.risk}`} style={{ width: `${item.utilization}%` }} /></div>
            <div className="shortages">{item.shortages.map((shortage) => <span key={shortage}>{shortage}</span>)}</div>
          </article>
        ))}
      </div>
    </aside>
  );
}
