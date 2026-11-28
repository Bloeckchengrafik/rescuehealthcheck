function BrandMark() {
  return <svg className="brand-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z" /><path d="M8 12h8M12 8v8" /></svg>;
}

export function DashboardHeader() {
  return (
    <header className="topbar">
      <div className="brand"><BrandMark /><span className="brand-name">rescuehealthcheck</span><span className="brand-divider" /><span className="deployment">Field operations · South Sudan</span></div>
      <div className="status-cluster"><span className="live-status"><i /> Live · 12:42 UTC</span><span className="update-time">Updated 2m ago</span><button className="profile" type="button" aria-label="Open account menu">RH</button></div>
    </header>
  );
}
