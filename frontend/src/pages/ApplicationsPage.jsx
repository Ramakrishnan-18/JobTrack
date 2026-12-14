import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { applicationsApi } from '../services/api';
import { APPLICATION_STATUSES, JOB_TYPES, formatDate, formatDateTime } from '../utils/constants';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ApplicationDetailModal } from '../components/applications/ApplicationDetailModal';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';

export const ApplicationsPage = ({
  refreshTrigger,
  onQuickAdd,
  onEditApplication,
  onDeleteApplication,
}) => {
  const { showToast } = useToast();
  const { settings } = useSettings();

  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: settings.defaultPageSize || 10,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [page, setPage] = useState(1);

  const [viewingApp, setViewingApp] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 260);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const result = await applicationsApi.list({
        search: debouncedSearch,
        status: statusFilter,
        jobType: jobTypeFilter,
        sort: sortOrder,
        page,
        limit: settings.defaultPageSize || 10,
      });
      setApplications(result.items);
      setPagination(result.pagination);
    } catch (err) {
      showToast(err?.normalized?.message || 'Failed to fetch applications.', 'error');
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    statusFilter,
    jobTypeFilter,
    sortOrder,
    page,
    settings.defaultPageSize,
    showToast,
  ]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications, refreshTrigger]);

  const handleViewDetails = async (app) => {
    try {
      const fresh = await applicationsApi.getById(app._id);
      setViewingApp(fresh);
    } catch {
      setViewingApp(app);
    }
  };

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setJobTypeFilter('All');
    setSortOrder('newest');
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(debouncedSearch) || statusFilter !== 'All' || jobTypeFilter !== 'All' || sortOrder !== 'newest';

  return (
    <div className="card">
      <div className="toolbar">
        <div className="filter-group">
          <div className="input-with-icon">
            <Search size={15} className="input-icon" />
            <input
              type="text"
              className="form-input"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by company or job role..."
              aria-label="Search applications by company or job role"
            />
          </div>

          <select
            className="form-select filter-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            className="form-select filter-select"
            value={jobTypeFilter}
            onChange={(e) => {
              setJobTypeFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by job type"
          >
            <option value="All">All Job Types</option>
            {JOB_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            className="form-select filter-select"
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              setPage(1);
            }}
            aria-label="Sort by application date"
          >
            <option value="newest">Date: Newest First</option>
            <option value="oldest">Date: Oldest First</option>
          </select>

          {hasActiveFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
              Clear Filters
            </button>
          )}
        </div>

        <button type="button" className="btn btn-primary" onClick={onQuickAdd}>
          <Plus size={15} />
          <span>New Application</span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching applications found' : 'No job applications yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search keywords or status filters.'
              : 'Start building your pipeline by adding your first job or internship application.'
          }
          actionLabel={hasActiveFilters ? 'Reset Filters' : 'Add Application'}
          onAction={hasActiveFilters ? resetFilters : onQuickAdd}
        />
      ) : (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Job Role</th>
                  <th>Type</th>
                  <th>Applied</th>
                  <th>Status</th>
                  <th>Interview</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <div className="cell-title">{app.companyName}</div>
                      {app.salary && <div className="cell-sub">{app.salary}</div>}
                    </td>
                    <td>
                      <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>{app.jobRole}</span>
                        {app.applicationUrl && (
                          <a
                            href={app.applicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open Job Posting"
                            style={{ color: 'var(--accent-primary)', display: 'inline-flex' }}
                          >
                            <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    </td>
                    <td>
                      <div>{app.jobType || 'Full-time'}</div>
                      <div className="cell-sub">{app.location || 'Location not specified'}</div>
                    </td>
                    <td>{formatDate(app.applicationDate, settings.dateFormat)}</td>
                    <td>
                      <StatusBadge status={app.status} />
                    </td>
                    <td>
                      {app.interviewDate ? (
                        <span style={{ fontSize: 12, fontWeight: 500 }}>
                          {formatDateTime(app.interviewDate)}
                        </span>
                      ) : (
                        <span className="cell-sub">—</span>
                      )}
                    </td>
                    <td>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => handleViewDetails(app)}
                          title="View Details"
                          aria-label={`View ${app.companyName}`}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => onEditApplication(app)}
                          title="Edit Application"
                          aria-label={`Edit ${app.companyName}`}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          onClick={() => onDeleteApplication(app)}
                          title="Delete Application"
                          aria-label={`Delete ${app.companyName}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination-bar">
            <div>
              Showing <strong>{applications.length}</strong> of <strong>{pagination.total}</strong>{' '}
              applications (Page {pagination.page} of {pagination.totalPages})
            </div>
            <div className="pagination-controls">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={14} />
                <span>Previous</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </>
      )}

      <ApplicationDetailModal
        application={viewingApp}
        onClose={() => setViewingApp(null)}
        onEdit={(app) => {
          setViewingApp(null);
          onEditApplication(app);
        }}
        onDelete={(app) => {
          setViewingApp(null);
          onDeleteApplication(app);
        }}
      />
    </div>
  );
};
