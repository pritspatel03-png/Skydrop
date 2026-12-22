import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/Layout';
import { Reports } from './pages/Reports';
import { Eta } from './pages/Eta';
import { Fleet } from './pages/Fleet';
import { Airspace } from './pages/Airspace';
import { Today } from './pages/Today';
import { Orders } from './pages/Orders';
import { LockerSim } from './pages/LockerSim';
import { Stock, Dispatch } from './pages/SprintFour';
import { Gallery } from './pages/Gallery';
import { Placeholder } from './pages/Placeholder';
import { Login } from './pages/Login';
import { Compare } from './pages/s8/Compare';
import { HubPlanner } from './pages/s8/HubPlanner';
import { PhotoChecks } from './pages/s8/PhotoChecks';
import { SosBoard } from './pages/s9/SosBoard';
import { RentalBoard } from './pages/s9/RentalBoard';
import { Demand } from './pages/Demand';
import { PeakTime } from './pages/PeakTime';
import { navItems } from './nav';
import { useAuth, bootstrap } from './lib/auth';
import { DroneLoader } from './motion/DroneLoader';

import { sandbox } from './lib/sandbox';
const Walkthrough = lazy(() => import('./pages/Walkthrough'));
const queryClient = new QueryClient();

function RequireAuth({ children }: { children: React.ReactNode }) {
  const user = useAuth((s) => s.user);
  const ready = useAuth((s) => s.ready);
  const loc = useLocation();
  if (!ready)
    return (
      <div className="flex h-full items-center justify-center">
        <DroneLoader />
      </div>
    );
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return <>{children}</>;
}

export function App() {
  useEffect(() => {
    void bootstrap();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={sandbox ? '/sandbox' : '/'}>
        {sandbox && (
          <div className="flex h-9 items-center justify-center gap-5 bg-d-flightBg text-d-text text-xs">
            <b className="text-d-flight">Test data</b> Changes stay in this tab{' '}
            <button className="underline" onClick={() => location.reload()}>
              Reset
            </button>
            <a className="underline" href="/">
              Exit test mode
            </a>
          </div>
        )}
        <div style={{ height: sandbox ? 'calc(100% - 36px)' : '100%', position: 'relative' }}>
          <Routes>
            <Route
              path="/preview/:screen?"
              element={
                <Suspense fallback={<DroneLoader />}>
                  <Walkthrough />
                </Suspense>
              }
            />
            <Route path="/login" element={sandbox ? <Navigate to="/" replace /> : <Login />} />
            <Route path="/demo/locker" element={<LockerSim />} />
            <Route path="/dev/gallery/:id" element={<Gallery />} />
            <Route
              element={
                <RequireAuth>
                  <Layout />
                </RequireAuth>
              }
            >
              <Route path="/" element={<Dispatch />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/demand" element={<Demand />} />
              <Route path="/peak-time" element={<PeakTime />} />
              <Route path="/eta" element={<Eta />} />
              <Route path="/stock" element={<Stock />} />
              <Route path="/dispatch" element={<Dispatch />} />
              <Route path="/riders" element={<Dispatch riders />} />
              <Route path="/fleet" element={<Fleet />} />
              <Route path="/airspace" element={<Airspace />} />
              <Route path="/today" element={<Today />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/sos" element={<SosBoard />} />
              <Route path="/rentals" element={<RentalBoard />} />
              <Route path="/hub-planner" element={<HubPlanner />} />
              <Route path="/photo-checks" element={<PhotoChecks />} />
              {['/reasons', '/metrics', '/demo'].map((path) => (
                <Route key={path} path={path} element={<Reports />} />
              ))}
              {navItems
                .filter(
                  (i) =>
                    ![
                      '/',
                      '/orders',
                      '/reasons',
                      '/metrics',
                      '/demo',
                      '/demand',
                      '/peak-time',
                      '/fleet',
                      '/airspace',
                      '/today',
                      '/compare',
                      '/sos',
                      '/rentals',
                      '/hub-planner',
                      '/photo-checks',
                      '/eta',
                      '/stock',
                      '/riders',
                      '/dispatch',
                    ].includes(i.path),
                )
                .map((i) => (
                  <Route
                    key={i.path}
                    path={i.path}
                    element={<Placeholder title={i.label} sprint={i.sprint} />}
                  />
                ))}
            </Route>
          </Routes>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
