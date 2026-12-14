import { useCallback, useEffect, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Plus,
  Pencil,
  Trash2,
  Building2,
  MapPin,
  BookOpen,
} from 'lucide-react';
import { applicationsApi } from '../services/api';
import { formatDateTime } from '../utils/constants';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { InterviewScheduleModal } from '../components/interviews/InterviewScheduleModal';
import { useToast } from '../context/ToastContext';

export const InterviewsPage = ({ refreshTrigger, onDataMutated }) => {
  const { showToast } = useToast();

  const [allApplications, setAllApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await applicationsApi.list({ limit: 100, sort: 'newest' });
      setAllApplications(result.items);
    } catch (err) {
      showToast(err?.normalized?.message || 'Failed to load interview schedule.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshTrigger]);

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const scheduled = allApplications.filter((item) => Boolean(item.interviewDate));
  const upcoming = scheduled
    .filter((item) => new Date(item.interviewDate) >= startOfToday)
    .sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate));
  const completed = scheduled
    .filter((item) => new Date(item.interviewDate) < startOfToday)
    .sort((a, b) => new Date(b.interviewDate) - new Date(a.interviewDate));

  const visibleList = activeTab === 'upcoming' ? upcoming : completed;

  const handleSaveSchedule = async (id, payload) => {
    setSubmitting(true);
    try {
      await applicationsApi.update(id, payload);
      showToast('Interview schedule saved successfully.', 'success');
      setModalOpen(false);
      setEditingApp(null);
      await loadData();
      onDataMutated();
    } catch (err) {
      showToast(err?.normalized?.message || 'Failed to update interview schedule.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearInterview = async (app) => {
    try {
      await applicationsApi.update(app._id, {
        interviewDate: null,
        interviewNotes: '',
        interviewPrep: '',
      });
      showToast(`Removed interview schedule for ${app.companyName}.`, 'info');
      await loadData();
      onDataMutated();
    } catch (err) {
      showToast(err?.normalized?.message || 'Failed to clear interview.', 'error');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading interview schedule..." />;
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn ${activeTab === 'upcoming' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('upcoming')}
            >
              <CalendarClock size={15} />
              <span>Upcoming Interviews ({upcoming.length})</span>
            </button>
            <button
              type="button"
              className={`btn ${activeTab === 'completed' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('completed')}
            >
              <CheckCircle2 size={15} />
              <span>Completed Interviews ({completed.length})</span>
            </button>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingApp(null);
              setModalOpen(true);
            }}
          >
            <Plus size={15} />
            <span>Schedule Interview</span>
          </button>
        </div>
      </div>

      {visibleList.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={activeTab === 'upcoming' ? CalendarClock : CheckCircle2}
            title={
              activeTab === 'upcoming'
                ? 'No upcoming interviews scheduled'
                : 'No completed interviews yet'
            }
            description={
              activeTab === 'upcoming'
                ? 'Schedule an interview for any active application to track date, time, notes, and preparation topics.'
                : 'Past interview dates will automatically appear here for your reference.'
            }
            actionLabel={activeTab === 'upcoming' && allApplications.length > 0 ? 'Schedule Interview' : undefined}
            onAction={() => {
              setEditingApp(null);
              setModalOpen(true);
            }}
          />
        </div>
      ) : (
        <div className="grid-2">
          {visibleList.map((item) => (
            <div key={item._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700 }}>{item.jobRole}</h3>
                    <StatusBadge status={item.status} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 5, color: 'var(--text-secondary)', fontSize: 13 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
                      <Building2 size={14} /> {item.companyName}
                    </span>
                    {item.location && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <MapPin size={13} /> {item.location}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="icon-btn"
                    title="Edit interview schedule & notes"
                    onClick={() => {
                      setEditingApp(item);
                      setModalOpen(true);
                    }}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    title="Clear interview schedule"
                    onClick={() => handleClearInterview(item)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 13,
                }}
              >
                <CalendarClock size={16} />
                <span>{formatDateTime(item.interviewDate)}</span>
              </div>

              <div>
                <div className="form-label" style={{ marginBottom: 4 }}>Interview Notes</div>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13, whiteSpace: 'pre-wrap' }}>
                  {item.interviewNotes || item.notes || 'No interview notes recorded yet.'}
                </p>
              </div>

              <div
                style={{
                  padding: 12,
                  borderRadius: 8,
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div
                  className="form-label"
                  style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}
                >
                  <BookOpen size={14} color="var(--accent-primary)" />
                  <span>Interview Preparation Information</span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13, whiteSpace: 'pre-wrap' }}>
                  {item.interviewPrep ||
                    'Add key topics, system design concepts, or company research questions to prepare effectively.'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <InterviewScheduleModal
        isOpen={modalOpen}
        applications={allApplications}
        selectedApplication={editingApp}
        submitting={submitting}
        onSubmit={handleSaveSchedule}
        onClose={() => {
          setModalOpen(false);
          setEditingApp(null);
        }}
      />
    </div>
  );
};
