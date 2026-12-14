import { Menu, Plus, RefreshCw } from 'lucide-react';

export const Header = ({ title, subtitle, dbStatus, onOpenMenu, onQuickAdd, onRefreshHealth }) => {
  const mode = dbStatus?.mode || 'offline';
  const modeLabel =
    mode === 'atlas'
      ? 'MongoDB Atlas Connected'
      : mode === 'dev_memory'
        ? 'Dev Memory Mode'
        : 'API Offline';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="topbar-title">{title}</h1>
          {subtitle && <div className="topbar-subtitle">{subtitle}</div>}
        </div>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="db-pill"
          onClick={onRefreshHealth}
          title="Click to re-check backend and database connection"
          style={{ cursor: 'pointer' }}
        >
          <span className={`db-dot ${mode}`} />
          <span className="db-pill-text">{modeLabel}</span>
          <RefreshCw size={12} />
        </button>

        <button type="button" className="btn btn-primary" onClick={onQuickAdd}>
          <Plus size={16} />
          <span>Add Application</span>
        </button>
      </div>
    </header>
  );
};
