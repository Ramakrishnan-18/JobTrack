import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  toDateInputValue,
  toDateTimeLocalValue,
} from '../../utils/constants';
import { validateApplicationForm } from '../../utils/validation';
import { useSettings } from '../../context/SettingsContext';

const buildInitialForm = (initialData, settings) => {
  if (initialData) {
    return {
      companyName: initialData.companyName || '',
      jobRole: initialData.jobRole || '',
      location: initialData.location || '',
      jobType: initialData.jobType || settings.defaultJobType || 'Full-time',
      applicationDate: toDateInputValue(initialData.applicationDate) || toDateInputValue(new Date()),
      status: initialData.status || settings.defaultStatus || 'Applied',
      salary: initialData.salary || '',
      description: initialData.description || '',
      applicationUrl: initialData.applicationUrl || '',
      interviewDate: toDateTimeLocalValue(initialData.interviewDate),
      notes: initialData.notes || '',
    };
  }

  return {
    companyName: '',
    jobRole: '',
    location: '',
    jobType: settings.defaultJobType || 'Full-time',
    applicationDate: toDateInputValue(new Date()),
    status: settings.defaultStatus || 'Applied',
    salary: '',
    description: '',
    applicationUrl: '',
    interviewDate: '',
    notes: '',
  };
};

export const ApplicationFormModal = ({
  isOpen,
  initialData = null,
  submitting = false,
  onSubmit,
  onClose,
}) => {
  const { settings } = useSettings();
  const [form, setForm] = useState(() => buildInitialForm(initialData, settings));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialForm(initialData, settings));
      setErrors({});
    }
  }, [isOpen, initialData, settings]);

  if (!isOpen) return null;

  const isEditing = Boolean(initialData?._id);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateApplicationForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      companyName: form.companyName.trim(),
      jobRole: form.jobRole.trim(),
      location: form.location.trim(),
      jobType: form.jobType,
      applicationDate: form.applicationDate,
      status: form.status,
      salary: form.salary.trim(),
      description: form.description.trim(),
      applicationUrl: form.applicationUrl.trim(),
      interviewDate: form.interviewDate ? new Date(form.interviewDate).toISOString() : null,
      notes: form.notes.trim(),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      const apiErrors = err?.normalized?.errors || [];
      if (apiErrors.length > 0) {
        const fieldErrors = {};
        for (const item of apiErrors) {
          if (item.field) fieldErrors[item.field] = item.message;
        }
        setErrors(fieldErrors);
      }
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{isEditing ? 'Edit Application' : 'Add Job Application'}</h2>
            <div className="cell-sub">
              {isEditing ? 'Update role details, status, or interview schedule' : 'Track a new job or internship opportunity'}
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close form">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div className="modal-body">
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="companyName">
                  Company Name <span className="required-star">*</span>
                </label>
                <input
                  id="companyName"
                  type="text"
                  className={`form-input ${errors.companyName ? 'invalid' : ''}`}
                  value={form.companyName}
                  onChange={handleChange('companyName')}
                  placeholder="e.g., Frigga Cloud Labs"
                />
                {errors.companyName && <span className="field-error">{errors.companyName}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="jobRole">
                  Job Role <span className="required-star">*</span>
                </label>
                <input
                  id="jobRole"
                  type="text"
                  className={`form-input ${errors.jobRole ? 'invalid' : ''}`}
                  value={form.jobRole}
                  onChange={handleChange('jobRole')}
                  placeholder="e.g., Software Developer Intern"
                />
                {errors.jobRole && <span className="field-error">{errors.jobRole}</span>}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="location">
                  Job Location
                </label>
                <input
                  id="location"
                  type="text"
                  className="form-input"
                  value={form.location}
                  onChange={handleChange('location')}
                  placeholder="e.g., Bengaluru / Remote"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="jobType">
                  Job Type
                </label>
                <select
                  id="jobType"
                  className={`form-select ${errors.jobType ? 'invalid' : ''}`}
                  value={form.jobType}
                  onChange={handleChange('jobType')}
                >
                  {JOB_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {errors.jobType && <span className="field-error">{errors.jobType}</span>}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="applicationDate">
                  Application Date <span className="required-star">*</span>
                </label>
                <input
                  id="applicationDate"
                  type="date"
                  className={`form-input ${errors.applicationDate ? 'invalid' : ''}`}
                  value={form.applicationDate}
                  onChange={handleChange('applicationDate')}
                />
                {errors.applicationDate && <span className="field-error">{errors.applicationDate}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="status">
                  Application Status
                </label>
                <select
                  id="status"
                  className={`form-select ${errors.status ? 'invalid' : ''}`}
                  value={form.status}
                  onChange={handleChange('status')}
                >
                  {APPLICATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                {errors.status && <span className="field-error">{errors.status}</span>}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="salary">
                  Salary or Stipend
                </label>
                <input
                  id="salary"
                  type="text"
                  className="form-input"
                  value={form.salary}
                  onChange={handleChange('salary')}
                  placeholder="e.g., $1,800/mo or 12 LPA"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="interviewDate">
                  Interview Date &amp; Time
                </label>
                <input
                  id="interviewDate"
                  type="datetime-local"
                  className={`form-input ${errors.interviewDate ? 'invalid' : ''}`}
                  value={form.interviewDate}
                  onChange={handleChange('interviewDate')}
                />
                {errors.interviewDate && <span className="field-error">{errors.interviewDate}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="applicationUrl">
                Application URL
              </label>
              <input
                id="applicationUrl"
                type="url"
                className={`form-input ${errors.applicationUrl ? 'invalid' : ''}`}
                value={form.applicationUrl}
                onChange={handleChange('applicationUrl')}
                placeholder="https://company.com/careers/job-id"
              />
              {errors.applicationUrl && <span className="field-error">{errors.applicationUrl}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="description">
                Job Description
              </label>
              <textarea
                id="description"
                rows={3}
                className="form-textarea"
                value={form.description}
                onChange={handleChange('description')}
                placeholder="Key responsibilities, tech stack, or requirements..."
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="notes">
                Notes
              </label>
              <textarea
                id="notes"
                rows={2}
                className="form-textarea"
                value={form.notes}
                onChange={handleChange('notes')}
                placeholder="Recruiter contact, referral details, or follow-up reminders..."
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
