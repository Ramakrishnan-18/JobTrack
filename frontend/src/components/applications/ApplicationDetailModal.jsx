import {
  Building2,
  Calendar,
  ExternalLink,
  MapPin,
  Pencil,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { formatDate, formatDateTime } from '../../utils/constants';
import { useSettings } from '../../context/SettingsContext';

export const ApplicationDetailModal = ({ application, onClose, onEdit, onDelete }) => {
  const { settings } = useSettings();

  if (!application) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 className="modal-title">{application.jobRole}</h2>
              <StatusBadge status={application.status} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, color: 'var(--text-secondary)' }}>
              <Building2 size={14} />
              <span style={{ fontWeight: 600 }}>{application.companyName}</span>
              <span>•</span>
              <span>{application.jobType || 'Full-time'}</span>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close details">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-grid-2">
            <div className="list-item">
              <span className="cell-sub" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={14} /> Location
              </span>
              <span style={{ fontWeight: 500 }}>{application.location || 'Not specified'}</span>
            </div>

            <div className="list-item">
              <span className="cell-sub" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Wallet size={14} /> Salary / Stipend
              </span>
              <span style={{ fontWeight: 500 }}>{application.salary || 'Not specified'}</span>
            </div>

            <div className="list-item">
              <span className="cell-sub" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={14} /> Applied Date
              </span>
              <span style={{ fontWeight: 500 }}>
                {formatDate(application.applicationDate, settings.dateFormat)}
              </span>
            </div>

            <div className="list-item">
              <span className="cell-sub" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={14} /> Interview Schedule
              </span>
              <span style={{ fontWeight: 500 }}>
                {application.interviewDate ? formatDateTime(application.interviewDate) : 'Not scheduled'}
              </span>
            </div>
          </div>

          {application.applicationUrl && (
            <div className="list-item">
              <span className="cell-sub">Job Posting URL</span>
              <a
                href={application.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: 'var(--accent-primary)',
                  fontWeight: 500,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <span>Open Posting</span>
                <ExternalLink size={14} />
              </a>
            </div>
          )}

          <div>
            <div className="form-label" style={{ marginBottom: 6 }}>Job Description</div>
            <div
              style={{
                padding: 12,
                borderRadius: 8,
                backgroundColor: 'var(--bg-subtle)',
                whiteSpace: 'pre-wrap',
                color: 'var(--text-secondary)',
              }}
            >
              {application.description || 'No job description recorded.'}
            </div>
          </div>

          <div>
            <div className="form-label" style={{ marginBottom: 6 }}>Application Notes</div>
            <div
              style={{
                padding: 12,
                borderRadius: 8,
                backgroundColor: 'var(--bg-subtle)',
                whiteSpace: 'pre-wrap',
                color: 'var(--text-secondary)',
              }}
            >
              {application.notes || 'No application notes added.'}
            </div>
          </div>

          {(application.interviewNotes || application.interviewPrep) && (
            <div className="form-grid-2">
              <div>
                <div className="form-label" style={{ marginBottom: 6 }}>Interview Notes</div>
                <div
                  style={{
                    padding: 12,
                    borderRadius: 8,
                    backgroundColor: 'var(--bg-subtle)',
                    whiteSpace: 'pre-wrap',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {application.interviewNotes || '—'}
                </div>
              </div>
              <div>
                <div className="form-label" style={{ marginBottom: 6 }}>Interview Preparation</div>
                <div
                  style={{
                    padding: 12,
                    borderRadius: 8,
                    backgroundColor: 'var(--bg-subtle)',
                    whiteSpace: 'pre-wrap',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {application.interviewPrep || '—'}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(application)}>
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            <button type="button" className="btn btn-primary" onClick={() => onEdit(application)}>
              <Pencil size={14} />
              <span>Edit Application</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
