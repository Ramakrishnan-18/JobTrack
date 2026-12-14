import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

const PAGE_META = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Real-time overview of your job search pipeline and upcoming interviews',
  },
  '/applications': {
    title: 'Applications',
    subtitle: 'Search, filter, update, and track every role you have applied to',
  },
  '/interviews': {
    title: 'Interview Management',
    subtitle: 'Schedule upcoming rounds, track completed interviews, and organize prep notes',
  },
  '/analytics': {
    title: 'Analytics & Insights',
    subtitle: 'Conversion rates, monthly activity trends, and role distribution',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Customize display, theme, defaults, and inspect live data storage',
  },
};

export const AppLayout = ({ children, dbStatus, onQuickAdd, onRefreshHealth }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const meta = PAGE_META[location.pathname] || PAGE_META['/'];

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-wrapper">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          dbStatus={dbStatus}
          onOpenMenu={() => setSidebarOpen(true)}
          onQuickAdd={onQuickAdd}
          onRefreshHealth={onRefreshHealth}
        />

        <main className="main-content">
          {dbStatus?.mode === 'dev_memory' && (
            <div className="dev-banner" role="alert">
              <AlertTriangle size={17} style={{ flexShrink: 0 }} />
              <div>
                <strong>Separated Development Mode:</strong> MongoDB Atlas is not configured yet (
                <code>MONGO_URI</code> unset). Changes are stored in backend memory and reset on server
                restart.
              </div>
            </div>
          )}

          {dbStatus?.mode === 'offline' && (
            <div className="dev-banner" role="alert">
              <AlertTriangle size={17} style={{ flexShrink: 0 }} />
              <div>
                <strong>Backend Connection Unavailable:</strong> Start the Express API server and verify{' '}
                <code>VITE_API_BASE_URL</code> in <code>frontend/.env</code>.
              </div>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
};
