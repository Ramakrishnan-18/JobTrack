import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { applicationsApi, healthApi } from './services/api';
import { ProtectedRoute, PublicOnlyRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { ApplicationFormModal } from './components/applications/ApplicationFormModal';
import { ConfirmModal } from './components/common/ConfirmModal';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { InterviewsPage } from './pages/InterviewsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

const JobTrackShell = () => {
  const { showToast } = useToast();
  const { settings } = useSettings();

  const [dbStatus, setDbStatus] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const checkHealth = useCallback(async () => {
    try {
      const health = await healthApi.check();
      setDbStatus(health.database);
    } catch {
      setDbStatus({ mode: 'offline', connected: false, host: null, database: null });
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const bumpRefresh = () => setRefreshTrigger((n) => n + 1);

  const handleOpenCreate = () => {
    setEditingApp(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (app) => {
    setEditingApp(app);
    setFormModalOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (editingApp?._id) {
        await applicationsApi.update(editingApp._id, payload);
        showToast(`Updated ${payload.companyName} (${payload.jobRole}).`, 'success');
      } else {
        await applicationsApi.create(payload);
        showToast(`Added ${payload.companyName} (${payload.jobRole}).`, 'success');
      }
      setFormModalOpen(false);
      setEditingApp(null);
      bumpRefresh();
    } catch (err) {
      showToast(err?.normalized?.message || 'Failed to save application.', 'error');
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const performDelete = async (app) => {
    setDeleting(true);
    try {
      await applicationsApi.remove(app._id);
      showToast(`Deleted application for ${app.companyName}.`, 'info');
      setDeleteTarget(null);
      bumpRefresh();
    } catch (err) {
      showToast(err?.normalized?.message || 'Failed to delete application.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleRequestDelete = (app) => {
    if (settings.confirmBeforeDelete) {
      setDeleteTarget(app);
    } else {
      performDelete(app);
    }
  };

  return (
    <AppLayout
      dbStatus={dbStatus}
      onQuickAdd={handleOpenCreate}
      onRefreshHealth={checkHealth}
    >
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              refreshTrigger={refreshTrigger}
              onQuickAdd={handleOpenCreate}
              onEditApplication={handleOpenEdit}
              onDeleteApplication={handleRequestDelete}
            />
          }
        />
        <Route
          path="/applications"
          element={
            <ApplicationsPage
              refreshTrigger={refreshTrigger}
              onQuickAdd={handleOpenCreate}
              onEditApplication={handleOpenEdit}
              onDeleteApplication={handleRequestDelete}
            />
          }
        />
        <Route
          path="/interviews"
          element={
            <InterviewsPage
              refreshTrigger={refreshTrigger}
              onDataMutated={bumpRefresh}
            />
          }
        />
        <Route
          path="/analytics"
          element={
            <AnalyticsPage
              refreshTrigger={refreshTrigger}
              onQuickAdd={handleOpenCreate}
            />
          }
        />
        <Route
          path="/settings"
          element={
            <SettingsPage
              dbStatus={dbStatus}
              onRefreshHealth={checkHealth}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ApplicationFormModal
        isOpen={formModalOpen}
        initialData={editingApp}
        submitting={submitting}
        onSubmit={handleFormSubmit}
        onClose={() => {
          setFormModalOpen(false);
          setEditingApp(null);
        }}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Application"
        message={
          deleteTarget
            ? `Are you sure you want to delete the application for "${deleteTarget.jobRole}" at "${deleteTarget.companyName}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Application"
        loading={deleting}
        onConfirm={() => deleteTarget && performDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppLayout>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <ToastProvider>
          <AuthProvider>
            <Routes>
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <LoginPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <RegisterPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <JobTrackShell />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </AuthProvider>
        </ToastProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
}
