import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider }    from './hooks/useTheme';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ToastProvider }    from './components/Toast';
import { useCases }         from './hooks/useCases';
import { useActivityLog }   from './hooks/useActivityLog';
import Navbar               from './components/Navbar';
import LoginPage            from './pages/LoginPage';
import Dashboard            from './pages/Dashboard';
import OnboardingPage       from './pages/OnboardingPage';
import OffboardingPage      from './pages/OffboardingPage';
import AdminPage            from './pages/AdminPage';
import ActivityLogPage      from './pages/ActivityLogPage';
import ProfilePage          from './pages/ProfilePage';
import './styles/globals.css';

function Layout({ children, caseCounts }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar caseCounts={caseCounts} />
      <main style={{ flex: 1 }}>{children}</main>
      <footer style={{ borderTop: '1px solid var(--border)', padding: '14px 24px', textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg-primary)' }}>
        Exponent Bizolution — IT Onboarding & Offboarding Portal &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function AppRoutes() {
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { cases, loading: casesLoading, error, createCase, updateCase, deleteCase, toggleItem, saveSignature } = useCases();
  const { addLog } = useActivityLog();

  if (authLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--text-muted)', fontSize: 14 }}>
      Loading…
    </div>
  );

  if (!user) return <LoginPage />;

  if (casesLoading) return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text-muted)', fontSize: 14 }}>
        Loading cases…
      </div>
    </Layout>
  );

  if (error) return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--accent)', fontSize: 14 }}>
        Error loading data: {error}
      </div>
    </Layout>
  );

  /* Wrap mutations with activity logging */
  const handleCreate = async (newCase) => {
    await createCase(newCase);
    addLog({ case_id: newCase.id, actor: user?.email || 'User', action: 'created_case', detail: `${newCase.type === 'onboarding' ? 'Onboarding' : 'Offboarding'} case created for ${newCase.employee_name}` });
  };

  const handleUpdate = async (updated) => {
    await updateCase(updated);
    addLog({ case_id: updated.id, actor: user?.email || 'User', action: 'updated_case', detail: `Case updated for ${updated.employee_name}` });
  };

  const handleDelete = async (caseId) => {
    const cas = cases.find((c) => c.id === caseId);
    await deleteCase(caseId);
    addLog({ case_id: null, actor: user?.email || 'User', action: 'deleted_case', detail: `Case deleted for ${cas?.employee_name || caseId}` });
  };

  const handleToggle = (caseId, itemId, actorName) => {
    const cas  = cases.find((c) => c.id === caseId);
    const item = cas?.checklist.find((i) => i.id === itemId);
    toggleItem(caseId, itemId, actorName);
    if (item) addLog({ case_id: caseId, actor: actorName || user?.email || 'User', action: item.done ? 'unchecked_item' : 'checked_item', detail: `${item.done ? 'Unchecked' : 'Completed'}: ${item.label} (${cas?.employee_name})` });
  };

  const handleSignature = (caseId, sig, field = 'signature') => {
    const cas = cases.find((c) => c.id === caseId);
    saveSignature(caseId, sig, field);
    const label = field === 'it_signature' ? 'IT/HR signoff' : 'Employee signature';
    addLog({ case_id: caseId, actor: user?.email || 'User', action: 'saved_signature', detail: `${label} saved for ${cas?.employee_name}` });
  };

  const caseCounts = {
    onboarding:  cases.filter((c) => c.type === 'onboarding'  && c.status !== 'completed').length,
    offboarding: cases.filter((c) => c.type === 'offboarding' && c.status !== 'completed').length,
  };

  const shared = { cases, onToggle: handleToggle, onSignature: handleSignature, onUpdate: handleUpdate, onDelete: handleDelete };

  return (
    <Layout caseCounts={caseCounts}>
      <Routes>
        <Route path="/"              element={<Dashboard       {...shared} />} />
        <Route path="/onboarding"    element={<OnboardingPage  {...shared} onCreateCase={handleCreate} />} />
        <Route path="/offboarding"   element={<OffboardingPage {...shared} onCreateCase={handleCreate} />} />
        <Route path="/activity-log"  element={<ActivityLogPage />} />
        <Route path="/profile"       element={<ProfilePage />} />
        <Route path="/admin"         element={isAdmin ? <AdminPage /> : <Navigate to="/" />} />
        <Route path="*"              element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
