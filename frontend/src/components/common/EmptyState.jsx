import { Briefcase } from 'lucide-react';

export const EmptyState = ({ icon: Icon = Briefcase, title, description, actionLabel, onAction }) => {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={22} />
      </div>
      <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>{title}</div>
      {description && <p style={{ maxWidth: 400, fontSize: 13 }}>{description}</p>}
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary btn-sm" onClick={onAction} style={{ marginTop: 6 }}>
          {actionLabel}
        </button>
      )}
    </div>
  );
};
