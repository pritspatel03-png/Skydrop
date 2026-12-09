import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/Layout';
import { LiveMap } from './pages/LiveMap';
import { Placeholder } from './pages/Placeholder';
import { Login } from './pages/Login';
import { navItems } from './nav';

const queryClient = new QueryClient();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/" element={<LiveMap />} />
            {navItems
              .filter((i) => i.path !== '/')
              .map((i) => (
                <Route
                  key={i.path}
                  path={i.path}
                  element={<Placeholder title={i.label} sprint={i.sprint} />}
                />
              ))}
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
