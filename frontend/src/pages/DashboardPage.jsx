import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Send,
  FileCheck2,
  CalendarClock,
  Award,
  XCircle,
  Plus,
  ArrowRight,
  Clock,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { applicationsApi } from '../services/api';
import { STATUS_COLORS, formatDate, formatDateTime } from '../utils/constants';
import { StatCard } from '../components/common/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ApplicationDetailModal } from '../components/applications/ApplicationDetailModal';
import { useToast } from '../context/ToastContext';
import { useSettings } from '../context/SettingsContext';

export const DashboardPage = ({ refreshTrigger, onQuickAdd, onEditApplication, onDeleteApplication }) => {
  const { showToast } = useToast();
  const { settings } = useSettings();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await applicationsApi.getStats();
      setStats(data);
    } catch (err) {
      const msg = err?.normalized?.message || 'Failed to load dashboard statistics.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadStats();
  }, [loadStats, refreshTrigger]);

  if (loading && !stats) {
    return <LoadingSpinner label="Loading dashboard metrics..." />;
  }

  if (error && !stats) {
    return (
      <div className="card">
        <EmptyState
          title="Unable to load dashboard"
          description={error}
          actionLabel="Retry"
          onAction={loadStats}
        />
      </div>
    );
  }

  const counts = stats?.statusCounts || {};
  const nonZeroStatuses = (stats?.statusDistribution || []).filter((item) => item.value > 0);
  const recentApplications = stats?.recentApplications || [];
  const upcomingInterviews = stats?.upcomingInterviews || [];
  const monthlyActivity = stats?.monthlyActivity || [];

  return (
    <div>
      <div className="kpi-grid">
        <StatCard
          title="Total Applications"
          value={stats?.totalApplications ?? 0}
          icon={Briefcase}
          iconBg="#EFF6FF"
          iconColor="#2563EB"
        />
        <StatCard
          title="Applied"
          value={counts.Applied ?? 0}
          icon={Send}
          iconBg="#EFF6FF"
          iconColor="#1D4ED8"
        />
        <StatCard
          title="Assessment"
          value={counts.Assessment ?? 0}
          icon={FileCheck2}
          iconBg="#F5F3FF"
          iconColor="#7C3AED"
        />
        <StatCard
          title="Interview"
          value={counts.Interview ?? 0}
          icon={CalendarClock}
          iconBg="#FFFBEB"
          iconColor="#D97706"
        />
        <StatCard
          title="Selected"
          value={counts.Selected ?? 0}
          icon={Award}
          iconBg="#ECFDF5"
          iconColor="#10B981"
        />
        <StatCard
          title="Rejected"
          value={counts.Rejected ?? 0}
          icon={XCircle}
          iconBg="#FEF2F2"
          iconColor="#EF4444"
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Application Activity</h2>
              <div className="card-subtitle">Applications submitted over the last 6 months</div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onQuickAdd}>
              <Plus size={14} />
              <span>Quick Add</span>
            </button>
          </div>

          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={monthlyActivity} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-color)',
                    borderRadius: 8,
                    color: 'var(--text-primary)',
                  }}
                />
                <Bar dataKey="applications" name="Applications" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Application Status Distribution</h2>
              <div className="card-subtitle">Breakdown across all pipeline stages</div>
            </div>
            <Link to="/analytics" className="btn btn-ghost btn-sm">
              <span>Full Analytics</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {nonZeroStatuses.length === 0 ? (
            <EmptyState
              title="No applications yet"
              description="Add your first job application to visualize status distribution."
              actionLabel="Add Application"
              onAction={onQuickAdd}
            />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ width: '58%', minWidth: 210, height: 250 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={nonZeroStatuses}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={84}
                      paddingAngle={3}
                    >
                      {nonZeroStatuses.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={STATUS_COLORS[entry.name]?.chart || '#64748B'}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-color)',
                        borderRadius: 8,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ flex: 1, minWidth: 140, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {nonZeroStatuses.map((item) => (
                  <div
                    key={item.name}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          backgroundColor: STATUS_COLORS[item.name]?.chart || '#64748B',
                        }}
                      />
                      <span style={{ fontSize: 13 }}>{item.name}</span>
                    </div>
                    <strong style={{ fontSize: 13 }}>{item.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Applications</h2>
              <div className="card-subtitle">Latest opportunities added to your tracker</div>
            </div>
            <Link to="/applications" className="btn btn-ghost btn-sm">
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <EmptyState
              title="No recent applications"
              description="Create your first job application record to see it listed here."
              actionLabel="Add Application"
              onAction={onQuickAdd}
            />
          ) : (
            <div className="list-stack">
              {recentApplications.map((app) => (
                <button
                  key={app._id}
                  type="button"
                  onClick={() => setSelectedApp(app)}
                  className="list-item"
                  style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
                >
                  <div>
                    <div className="cell-title">{app.jobRole}</div>
                    <div className="cell-sub">
                      {app.companyName} • Applied {formatDate(app.applicationDate, settings.dateFormat)}
                    </div>
                  </div>
                  <StatusBadge status={app.status} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Upcoming Interviews</h2>
              <div className="card-subtitle">Scheduled interviews sorted chronologically</div>
            </div>
            <Link to="/interviews" className="btn btn-ghost btn-sm">
              <span>Manage</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {upcomingInterviews.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="No upcoming interviews"
              description="Add an interview date to any application or schedule one from Interview Management."
            />
          ) : (
            <div className="list-stack">
              {upcomingInterviews.map((item) => (
                <div key={item._id} className="list-item">
                  <div>
                    <div className="cell-title">{item.companyName}</div>
                    <div className="cell-sub">{item.jobRole}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        fontSize: 12,
                        fontWeight: 600,
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <Clock size={13} />
                      <span>{formatDateTime(item.interviewDate)}</span>
                    </div>
                    <div className="cell-sub">{item.location || item.jobType}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ApplicationDetailModal
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onEdit={(app) => {
          setSelectedApp(null);
          onEditApplication(app);
        }}
        onDelete={(app) => {
          setSelectedApp(null);
          onDeleteApplication(app);
        }}
      />
    </div>
  );
};
