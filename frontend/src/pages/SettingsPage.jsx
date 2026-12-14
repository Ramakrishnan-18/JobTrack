import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Database,
  Download,
  LogOut,
  Monitor,
  Palette,
  RotateCcw,
  Sliders,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { APPLICATION_STATUSES, JOB_TYPES } from '../utils/constants';
import { applicationsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';

const downloadBlob = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
};

export const SettingsPage = ({ dbStatus, onRefreshHealth }) => {
  const { user, logout } = useAuth();
  const { settings, updateSettings, resetSettings } = useSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(false);

  const handleSignOut = () => {
    logout();
    showToast('Signed out successfully.', 'info');
    navigate('/login', { replace: true });
  };

  const handleExport = async (format) => {
    setExporting(true);
    try {
      const { items } = await applicationsApi.list({ limit: 100, sort: 'newest' });
      if (items.length === 0) {
        showToast('No application records available to export.', 'info');
        return;
      }

      const dateTag = new Date().toISOString().slice(0, 10);
      if (format === 'json') {
        downloadBlob(JSON.stringify(items, null, 2), `jobtrack-export-${dateTag}.json`, 'application/json');
        showToast(`Exported ${items.length} applications as JSON.`, 'success');
      } else {
        const headers = [
          'Company Name',
          'Job Role',
          'Location',
          'Job Type',
          'Status',
          'Application Date',
          'Salary',
          'Interview Date',
          'Application URL',
          'Notes',
        ];
        const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const rows = items.map((item) =>
          [
            item.companyName,
            item.jobRole,
            item.location,
            item.jobType,
            item.status,
            item.applicationDate ? new Date(item.applicationDate).toISOString().slice(0, 10) : '',
            item.salary,
            item.interviewDate ? new Date(item.interviewDate).toISOString() : '',
            item.applicationUrl,
            item.notes,
          ]
            .map(escapeCsv)
            .join(',')
        );
        const csv = [headers.map(escapeCsv).join(','), ...rows].join('\n');
        downloadBlob(csv, `jobtrack-export-${dateTag}.csv`, 'text/csv;charset=utf-8;');
        showToast(`Exported ${items.length} applications as CSV.`, 'success');
      }
    } catch (err) {
      showToast(err?.normalized?.message || 'Failed to export applications.', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <Palette size={18} color="var(--accent-primary)" />
            <div>
              <h2 className="card-title">Theme Preferences</h2>
              <div className="card-subtitle">Choose your preferred workspace appearance</div>
            </div>
          </div>
        </div>

        <div className="list-stack">
          <div className="form-group">
            <label className="form-label" htmlFor="themeSelect">Color Theme</label>
            <select
              id="themeSelect"
              className="form-select"
              value={settings.theme}
              onChange={(e) => {
                updateSettings({ theme: e.target.value });
                showToast(`Theme switched to ${e.target.value}.`, 'info');
              }}
            >
              <option value="light">Light (SaaS Clean)</option>
              <option value="dark">Dark Mode</option>
              <option value="system">Match System Preference</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <Monitor size={18} color="var(--accent-primary)" />
            <div>
              <h2 className="card-title">Display Preferences</h2>
              <div className="card-subtitle">Control table density, dates, and pagination</div>
            </div>
          </div>
        </div>

        <div className="list-stack">
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="densitySelect">Table &amp; Card Density</label>
              <select
                id="densitySelect"
                className="form-select"
                value={settings.density}
                onChange={(e) => updateSettings({ density: e.target.value })}
              >
                <option value="comfortable">Comfortable</option>
                <option value="compact">Compact</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="dateFormatSelect">Date Format</label>
              <select
                id="dateFormatSelect"
                className="form-select"
                value={settings.dateFormat}
                onChange={(e) => updateSettings({ dateFormat: e.target.value })}
              >
                <option value="medium">Dec 13, 2026</option>
                <option value="short">Dec 13</option>
                <option value="iso">2026-12-13 (ISO)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pageSizeSelect">Default Rows Per Page</label>
            <select
              id="pageSizeSelect"
              className="form-select"
              value={settings.defaultPageSize}
              onChange={(e) => updateSettings({ defaultPageSize: Number(e.target.value) })}
            >
              <option value={5}>5 applications</option>
              <option value={10}>10 applications</option>
              <option value={20}>20 applications</option>
              <option value={50}>50 applications</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <Sliders size={18} color="var(--accent-primary)" />
            <div>
              <h2 className="card-title">Application Management Preferences</h2>
              <div className="card-subtitle">Set smart defaults for new applications</div>
            </div>
          </div>
        </div>

        <div className="list-stack">
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="defaultJobType">Default Job Type</label>
              <select
                id="defaultJobType"
                className="form-select"
                value={settings.defaultJobType}
                onChange={(e) => updateSettings({ defaultJobType: e.target.value })}
              >
                {JOB_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="defaultStatus">Default Initial Status</label>
              <select
                id="defaultStatus"
                className="form-select"
                value={settings.defaultStatus}
                onChange={(e) => updateSettings({ defaultStatus: e.target.value })}
              >
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label
            className="list-item"
            style={{ cursor: 'pointer', userSelect: 'none' }}
          >
            <div>
              <div className="cell-title">Confirm before deleting</div>
              <div className="cell-sub">Show a confirmation prompt prior to deleting records</div>
            </div>
            <input
              type="checkbox"
              checked={settings.confirmBeforeDelete}
              onChange={(e) => updateSettings({ confirmBeforeDelete: e.target.checked })}
              style={{ width: 17, height: 17, accentColor: 'var(--accent-primary)' }}
            />
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                resetSettings();
                showToast('Preferences reset to defaults.', 'info');
              }}
            >
              <RotateCcw size={14} />
              <span>Reset Preferences</span>
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <Database size={18} color="var(--accent-primary)" />
            <div>
              <h2 className="card-title">Data Management Information</h2>
              <div className="card-subtitle">Live database connection state and data export</div>
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onRefreshHealth}>
            <RefreshCw size={14} />
            <span>Check Health</span>
          </button>
        </div>

        <div className="list-stack">
          <div className="list-item">
            <span className="cell-sub">Storage Mode</span>
            <strong>
              {dbStatus?.mode === 'atlas'
                ? 'MongoDB Atlas (Persistent)'
                : dbStatus?.mode === 'dev_memory'
                  ? 'Separated Development Memory Mode'
                  : 'Disconnected / Offline'}
            </strong>
          </div>
          <div className="list-item">
            <span className="cell-sub">Database Host</span>
            <span>{dbStatus?.host || 'Not connected'}</span>
          </div>
          <div className="list-item">
            <span className="cell-sub">Database Name</span>
            <span>{dbStatus?.database || '—'}</span>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 6 }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={exporting}
              onClick={() => handleExport('csv')}
            >
              <Download size={15} />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={exporting}
              onClick={() => handleExport('json')}
            >
              <Download size={15} />
              <span>Export JSON</span>
            </button>
          </div>
        </div>
      </div>

      {user && (
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <UserCheck size={18} color="var(--accent-primary)" />
              <div>
                <h2 className="card-title">Authenticated Account</h2>
                <div className="card-subtitle">Signed-in user session &amp; data isolation</div>
              </div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleSignOut}>
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>

          <div className="list-stack">
            <div className="list-item">
              <span className="cell-sub">Account Name</span>
              <strong>{user.name}</strong>
            </div>
            <div className="list-item">
              <span className="cell-sub">Email Address</span>
              <span>{user.email}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
