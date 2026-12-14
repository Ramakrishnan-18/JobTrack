import { useEffect, useState } from 'react';
import { CalendarClock, X } from 'lucide-react';
import { APPLICATION_STATUSES, toDateTimeLocalValue } from '../../utils/constants';

export const InterviewScheduleModal = ({
  isOpen,
  applications = [],
  selectedApplication = null,
  submitting = false,
  onSubmit,
  onClose,
}) => {
  const [targetId, setTargetId] = useState('');
  const [interviewDate, setInterviewDate] = useState('');
  const [status, setStatus] = useState('Interview');
  const [interviewNotes, setInterviewNotes] = useState('');
  const [interviewPrep, setInterviewPrep] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (selectedApplication) {
      setTargetId(selectedApplication._id);
      setInterviewDate(toDateTimeLocalValue(selectedApplication.interviewDate));
      setStatus(selectedApplication.status === 'Applied' ? 'Interview' : selectedApplication.status);
      setInterviewNotes(selectedApplication.interviewNotes || '');
      setInterviewPrep(selectedApplication.interviewPrep || '');
    } else {
      setTargetId(applications[0]?._id || '');
      setInterviewDate('');
      setStatus('Interview');
      setInterviewNotes('');
      setInterviewPrep('');
    }
    setError('');
  }, [isOpen, selectedApplication, applications]);

  if (!isOpen) return null;

  const handleApplicationSelect = (id) => {
    setTargetId(id);
    const match = applications.find((item) => item._id === id);
    if (match) {
      setInterviewDate(toDateTimeLocalValue(match.interviewDate));
      setStatus(match.status === 'Applied' ? 'Interview' : match.status);
      setInterviewNotes(match.interviewNotes || '');
      setInterviewPrep(match.interviewPrep || '');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!targetId) {
      setError('Select a job application to schedule.');
      return;
    }
    if (!interviewDate) {
      setError('Interview date and time are required.');
      return;
    }
    const parsed = new Date(interviewDate);
    if (Number.isNaN(parsed.getTime())) {
      setError('Enter a valid interview date and time.');
      return;
    }

    await onSubmit(targetId, {
      interviewDate: parsed.toISOString(),
      status,
      interviewNotes: interviewNotes.trim(),
      interviewPrep: interviewPrep.trim(),
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CalendarClock size={19} color="var(--accent-primary)" />
            <div>
              <h2 className="modal-title">
                {selectedApplication ? 'Update Interview Details' : 'Schedule Interview'}
              </h2>
              <div className="cell-sub">Set interview date, notes, and preparation checklist</div>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {!selectedApplication && (
              <div className="form-group">
                <label className="form-label" htmlFor="interviewAppSelect">
                  Select Application <span className="required-star">*</span>
                </label>
                <select
                  id="interviewAppSelect"
                  className="form-select"
                  value={targetId}
                  onChange={(e) => handleApplicationSelect(e.target.value)}
                >
                  {applications.length === 0 ? (
                    <option value="">No applications available — create one first</option>
                  ) : (
                    applications.map((app) => (
                      <option key={app._id} value={app._id}>
                        {app.companyName} — {app.jobRole} ({app.status})
                      </option>
                    ))
                  )}
                </select>
              </div>
            )}

            {selectedApplication && (
              <div className="list-item" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                <div>
                  <div className="cell-title">{selectedApplication.companyName}</div>
                  <div className="cell-sub">{selectedApplication.jobRole}</div>
                </div>
                <span className="cell-sub">{selectedApplication.location || 'Location N/A'}</span>
              </div>
            )}

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="scheduleDate">
                  Interview Date &amp; Time <span className="required-star">*</span>
                </label>
                <input
                  id="scheduleDate"
                  type="datetime-local"
                  className={`form-input ${error ? 'invalid' : ''}`}
                  value={interviewDate}
                  onChange={(e) => {
                    setInterviewDate(e.target.value);
                    setError('');
                  }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="scheduleStatus">
                  Application Status
                </label>
                <select
                  id="scheduleStatus"
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && <div className="field-error">{error}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="interviewNotes">
                Interview Notes &amp; Format
              </label>
              <textarea
                id="interviewNotes"
                rows={3}
                className="form-textarea"
                value={interviewNotes}
                onChange={(e) => setInterviewNotes(e.target.value)}
                placeholder="Meeting link, interviewer name, round format (DSA, System Design, HR)..."
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="interviewPrep">
                Interview Preparation Information
              </label>
              <textarea
                id="interviewPrep"
                rows={4}
                className="form-textarea"
                value={interviewPrep}
                onChange={(e) => setInterviewPrep(e.target.value)}
                placeholder="Topics to revise, project walkthrough points, questions to ask the interviewer..."
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || (!selectedApplication && applications.length === 0)}
            >
              {submitting ? 'Saving...' : 'Save Interview Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
