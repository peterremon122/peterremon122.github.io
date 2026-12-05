import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import AdminArea from './admin/AdminArea.jsx';
import AdminAuthProvider from './admin/AdminAuthProvider.jsx';
import AdminLogin from './admin/AdminLogin.jsx';
import LoadingScreen from './components/ui/LoadingScreen.jsx';

const PublicRouteGroups = lazy(() => import('./routes/PublicRouteGroups.jsx'));
const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

function PublicRouteLoading() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setVisible(true), 140);
    return () => window.clearTimeout(timeoutId);
  }, []);

  return visible ? <LoadingScreen /> : null;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/admin"
        element={(
          <AdminAuthProvider>
            <Outlet />
          </AdminAuthProvider>
        )}
      >
        <Route path="login" element={<AdminLogin />} />
        <Route index element={<AdminArea />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
      <Route
        path="/*"
        element={(
          <Suspense fallback={<PublicRouteLoading />}>
            <PublicRouteGroups />
          </Suspense>
        )}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={routerBasename}>
      <AppRoutes />
    </BrowserRouter>
  );
}
