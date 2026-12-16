import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/Layout';
import { LiveMap } from './pages/LiveMap';
import { Orders } from './pages/Orders';
import { LockerSim } from './pages/LockerSim';
import { Gallery } from './pages/Gallery';
import { Placeholder } from './pages/Placeholder';
import { Login } from './pages/Login';
import { Demand } from './pages/Demand';
import { PeakTime } from './pages/PeakTime';
import { navItems } from './nav';
import { useAuth, bootstrap } from './lib/auth';
import { DroneLoader } from './motion/DroneLoader';

const queryClient = new QueryClient();

function RequireAuth({ children }: { children: React.ReactNode }) {
  const user = useAuth((s) => s.user);
  const ready = useAuth((s) => s.ready);
  const loc = useLocation();
  if (!ready) return <div className="flex h-full items-center justify-center"><DroneLoader /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return <>{children}</>;
}

export function App() {
  useEffect(() => {
    void bootstrap();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/demo/locker" element={<LockerSim />} />
          <Route path="/dev/gallery/:id" element={<Gallery />} />
          <Route
            element={
              <RequireAuth>
                <Layout />
              </RequireAuth>
            }
          >
            <Route path="/" element={<LiveMap />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/demand" element={<Demand />} />
            <Route path="/peak-time" element={<PeakTime />} />
            {navItems
              .filter((i) => !['/', '/orders', '/demand', '/peak-time'].includes(i.path))
              .map((i) => (
                <Route key={i.path} path={i.path} element={<Placeholder title={i.label} sprint={i.sprint} />} />
              ))}
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
