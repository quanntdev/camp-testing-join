import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { useAuthStore } from './store/authStore';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CampaignsPage from './pages/CampaignsPage';
import NewCampaignPage from './pages/NewCampaignPage';
import CampaignDetailPage from './pages/CampaignDetailPage';
import EditCampaignPage from './pages/EditCampaignPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore(s => s.token);
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#1677ff' } }}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/campaigns"
            element={<ProtectedRoute><CampaignsPage /></ProtectedRoute>}
          />
          <Route
            path="/campaigns/new"
            element={<ProtectedRoute><NewCampaignPage /></ProtectedRoute>}
          />
          <Route
            path="/campaigns/:id/edit"
            element={<ProtectedRoute><EditCampaignPage /></ProtectedRoute>}
          />
          <Route
            path="/campaigns/:id"
            element={<ProtectedRoute><CampaignDetailPage /></ProtectedRoute>}
          />
          <Route path="*" element={<Navigate to="/campaigns" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}
