import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AppProvider } from './context/AppContext';
import { AdminPage } from './pages/AdminPage';
import { AppWorkspacePage } from './pages/AppWorkspacePage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { AuditPage } from './pages/AuditPage';
import { DataPage } from './pages/DataPage';
import { DemoAdminPage } from './pages/DemoAdminPage';
import { DemoUserPage } from './pages/DemoUserPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { OverviewPage } from './pages/OverviewPage';
import { PitchDeckPage } from './pages/PitchDeckPage';
import { PresentationPage } from './pages/PresentationPage';
import { SecurityPage } from './pages/SecurityPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/app" element={<AppWorkspacePage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/demo-user" element={<DemoUserPage />} />
            <Route path="/demo-admin" element={<DemoAdminPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/data" element={<DataPage />} />
            <Route path="/security" element={<SecurityPage />} />
            <Route path="/architecture" element={<ArchitecturePage />} />
            <Route path="/presentation" element={<PresentationPage />} />
            <Route path="/pitchdeck" element={<PitchDeckPage />} />
            <Route path="/audit" element={<AuditPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
