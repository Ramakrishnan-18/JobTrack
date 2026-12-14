import { useCallback, useEffect, useState } from 'react';
import {
  TrendingUp,
  Award,
  CalendarCheck2,
  Briefcase,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import { applicationsApi } from '../services/api';
import { STATUS_COLORS } from '../utils/constants';
import { StatCard } from '../components/common/StatCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { useToast } from '../context/ToastContext';

const JOB_TYPE_COLORS = ['#2563EB', '#0EA5E9', '#7C3AED', '#10B981', '#F59E0B', '#64748B'];

export const AnalyticsPage = ({ refreshTrigger, onQuickAdd }) => {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const data = await applicationsApi.getStats();
      setStats(data);
    } catch (err) {
      showToast(err?.normalized?.message || 'Failed to load analytics.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadStats();
  }, [loadStats, refreshTrigger]);

  if (loading && !stats) {
    return <LoadingSpinner label="Calculating recruitment analytics..." />;
  }

  if (!stats || stats.totalApplications === 0) {
    return (
      <div className="card">
        <EmptyState
          title="No analytics data available yet"
          description="Add job applications to generate real-time conversion rates, monthly trends, and role breakdowns."
          actionLabel="Add First Application"
          onAction={onQuickAdd}
        />
      </div>
    );
  }

  const { rates, totalApplications, monthlyActivity, statusDistribution, jobTypeDistribution } = stats;

  return (
    <div>
      <div className="grid-3" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        <StatCard
          title="Total Tracked"
          value={totalApplications}
          icon={Briefcase}
          subtitle="All submitted applications"
        />
        <StatCard
          title="Interview Conversion"
          value={`${rates?.interviewConversionRate ?? 0}%`}
          icon={TrendingUp}
          iconBg="#FFFBEB"
          iconColor="#D97706"
          subtitle="Reached interview or selected"
        />
        <StatCard
          title="Selection Rate"
          value={`${rates?.selectionRate ?? 0}%`}
          icon={Award}
          iconBg="#ECFDF5"
          iconColor="#10B981"
          subtitle="Offers & selected roles"
        />
        <StatCard
          title="Completed Interviews"
          value={stats.completedInterviewsCount ?? 0}
          icon={CalendarCheck2}
          iconBg="#F5F3FF"
          iconColor="#7C3AED"
          subtitle="Past scheduled interview dates"
        />
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Monthly Application Trends</h2>
            <div className="card-subtitle">
              Applications submitted, interviews scheduled, and offers selected per month
            </div>
          </div>
        </div>
        <div style={{ width: '100%', height: 310 }}>
          <ResponsiveContainer>
            <LineChart data={monthlyActivity} margin={{ top: 10, right: 18, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-color)',
                  borderRadius: 8,
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="applications"
                name="Applications"
                stroke="#2563EB"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="interviews"
                name="Interviews"
                stroke="#D97706"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="selected"
                name="Selected"
                stroke="#10B981"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Application Status Distribution</h2>
              <div className="card-subtitle">Current count across every recruitment stage</div>
            </div>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={statusDistribution} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-color)',
                    borderRadius: 8,
                  }}
                />
                <Bar dataKey="value" name="Applications" radius={[6, 6, 0, 0]}>
                  {statusDistribution.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={STATUS_COLORS[entry.name]?.chart || '#64748B'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Job Type Distribution</h2>
              <div className="card-subtitle">Opportunities grouped by employment category</div>
            </div>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={jobTypeDistribution} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-color)',
                    borderRadius: 8,
                  }}
                />
                <Bar dataKey="count" name="Applications" radius={[6, 6, 0, 0]}>
                  {jobTypeDistribution.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={JOB_TYPE_COLORS[idx % JOB_TYPE_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
