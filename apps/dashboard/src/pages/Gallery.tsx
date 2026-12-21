import { LoginForm } from './Login';
import { S8_GALLERIES } from './s8/Gallery';
import { Logo } from '../components/Logo';
// S3-UI-01 dev component gallery. Harness opens /dev/gallery/:id; unknown ids
// render a not-built marker the visual runner detects. Screen ids (O02, S3x-*)
// are added by the screen tickets.
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { SimulatedBadge } from '../components/insights/SimulatedBadge';
import { KpiTile, MetricChip, ScopeSwitch } from '../components/insights/tiles';
import { StaffingCard } from '../components/insights/StaffingCard';
import { JobWarningBanner, DarkEmptyState } from '../components/insights/banners';
import { TopAreasList } from '../components/insights/TopAreasList';
import { HourSlider } from '../components/insights/HourSlider';
import { HeatGrid } from '../components/insights/HeatGrid';
import { ForecastChart, type ForecastPoint } from '../components/insights/ForecastChart';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-d-line bg-d-panel p-5">
      <h3 className="font-head text-[18px] text-d-text">{title}</h3>
      {children}
    </section>
  );
}

const heat = Array.from({ length: 7 }, (_, r) =>
  Array.from({ length: 24 }, (_, c) => (Math.sin(r + c / 3) + 1) / 2),
);
const forecast: ForecastPoint[] = Array.from({ length: 24 }, (_, i) => {
  const p = 6 + 6 * Math.sin(i / 3);
  return {
    ts: `${i}:00`,
    predicted: p,
    lower: p - 2,
    upper: p + 2,
    actual: i < 10 ? Math.max(0, p + (i % 3) - 1) : null,
  };
});

function DashboardComponentsS3() {
  const [scope, setScope] = useState<'city' | 'hub'>('city');
  const [hour, setHour] = useState(9);
  const [playing, setPlaying] = useState(false);
  return (
    <div className="min-h-screen bg-d-bg p-8 text-d-text">
      <div className="mb-6 flex items-center gap-3">
        <h1 className="font-head text-[28px]">Dashboard components · Sprint 3</h1>
        <SimulatedBadge />
      </div>
      <div className="grid grid-cols-2 gap-5">
        <Section title="KpiTile / MetricChip / ScopeSwitch">
          <div className="flex flex-wrap gap-3">
            <KpiTile label="Orders today" value="1,284" />
            <KpiTile label="Avg ETA" value="7.4 min" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <MetricChip label="MAE" value="1.07" good />
            <MetricChip label="Coverage" value="83.8%" />
            <ScopeSwitch
              value={scope}
              onChange={setScope}
              options={[
                { value: 'city', label: 'City' },
                { value: 'hub', label: 'Hub' },
              ]}
            />
          </div>
        </Section>
        <Section title="StaffingCard">
          <div className="flex gap-3">
            <StaffingCard
              block={{
                from: '08:00',
                to: '12:00',
                forecast_orders: 118,
                suggested_drones: 6,
                suggested_operators: 2,
              }}
            />
            <StaffingCard
              block={{
                from: '16:00',
                to: '20:00',
                forecast_orders: 210,
                suggested_drones: 10,
                suggested_operators: 3,
                peak: true,
              }}
            />
          </div>
        </Section>
        <Section title="TopAreasList">
          <TopAreasList
            areas={[
              { rank: 1, name: 'Navrangpura', orders: 38, share_pct: 22 },
              { rank: 2, name: 'Satellite', orders: 29, share_pct: 17 },
              { rank: 3, name: 'Bodakdev', orders: 21, share_pct: 12 },
            ]}
          />
        </Section>
        <Section title="HourSlider">
          <HourSlider
            hour={hour}
            playing={playing}
            onHour={setHour}
            onTogglePlay={() => setPlaying((p) => !p)}
          />
        </Section>
        <Section title="HeatGrid (weekday × hour)">
          <HeatGrid values={heat} />
        </Section>
        <Section title="ForecastChart">
          <ForecastChart series={forecast} />
        </Section>
        <Section title="JobWarningBanner">
          <JobWarningBanner message="Nightly job last ran 2 days ago." canRun onRun={() => {}} />
        </Section>
        <Section title="DarkEmptyState">
          <DarkEmptyState
            title="No forecast yet"
            body="Run the nightly job to generate a 7-day forecast."
          />
        </Section>
      </div>
    </div>
  );
}

const GALLERIES: Record<string, () => JSX.Element> = {
  'S2x-04': () => (
    <div className="min-h-screen bg-d-bg pt-12">
      <div className="mb-8 flex justify-center">
        <Logo variant="ops" tone="light" size={44} />
      </div>
      <div className="mx-auto flex max-w-[912px] gap-8">
        <LoginForm />
        <LoginForm />
      </div>
    </div>
  ),
  'dashboard-components-s3': DashboardComponentsS3,
  ...S8_GALLERIES,
};

export function Gallery() {
  const { id = '' } = useParams();
  const G = GALLERIES[id];
  if (!G)
    return (
      <div data-testid="not-built" className="p-8 text-d-muted">
        Gallery “{id}” not built yet
      </div>
    );
  return <G />;
}
