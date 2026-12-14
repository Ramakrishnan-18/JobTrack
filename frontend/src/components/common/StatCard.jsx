export const StatCard = ({ title, value, icon: Icon, iconBg, iconColor, subtitle }) => {
  return (
    <div className="kpi-card">
      <div className="kpi-top">
        <span className="kpi-label">{title}</span>
        {Icon && (
          <div
            className="kpi-icon-wrap"
            style={{ backgroundColor: iconBg || 'var(--accent-soft)', color: iconColor || 'var(--accent-primary)' }}
          >
            <Icon size={17} />
          </div>
        )}
      </div>
      <div className="kpi-value">{value}</div>
      {subtitle && <div className="cell-sub">{subtitle}</div>}
    </div>
  );
};
