import { describe, it, expect, vi, afterEach } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { S8_GALLERIES } from '../pages/s8/Gallery';
import { CompareView, type Assumptions } from '../pages/s8/Compare';
import DesignPage from '../components/design/fixtures';
import { PhotoChecksView } from '../pages/s8/PhotoChecks';
import { setMotionPref } from '../motion';

const show = (id: string) => {
  const Screen = S8_GALLERIES[id];
  return render(<MemoryRouter><Screen /></MemoryRouter>);
};
const assumptions = {
  version: 2, drone_cost_per_km_inr: 3.5, drone_fixed_cost_per_flight_inr: 15, operator_cost_per_hour_inr: 250,
  drones_per_operator: 5, bike_cost_per_delivery_inr: 40, bike_cost_per_km_inr: 2.5, bike_co2_g_per_km: 35,
  drone_co2_g_per_km: 3, traffic_factor_by_hour: {},
} as Assumptions;
afterEach(() => setMotionPref('system'));

describe('S8-FE-01 drone vs bike', () => {
  it('editing an assumption sends the new number to be recalculated', () => {
    const onSave = vi.fn();
    render(
      <CompareView assumptions={assumptions} months={[]} month="" onMonth={() => {}} hubFilter="" onHubFilter={() => {}}
        canEdit onSave={onSave} single={{ hub_id: '', drop_point_id: '', hour: 19 }} onSingle={() => {}} hubs={[]} drops={[]} />,
    );
    fireEvent.change(screen.getByLabelText('Bike, each delivery'), { target: { value: '55' } });
    fireEvent.click(screen.getByRole('button', { name: 'Recalculate' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ bike_cost_per_delivery_inr: 55 }));
  });

  it('assumptions are always visible, and the data is labelled simulated', () => {
    render(<MemoryRouter><DesignPage id="S8x-01" /></MemoryRouter>);
    expect(screen.getByText('What we assumed')).toBeInTheDocument();
    expect(screen.getByLabelText('Drones for one operator')).toHaveValue(5);
    expect(screen.getByText('Simulated data')).toBeInTheDocument();
  });

  it('says later and more when the drone is slower and costs more', () => {
    const none = () => {};
    const avg = { drone_min: 30, bike_min: 20, drone_cost_inr: 50, bike_cost_inr: 40, drone_co2_g: 10, bike_co2_g: 200 };
    render(
      <CompareView data={{ orders: 4, assumptions_version: 2, share_faster_pct: 0, avg, sample_trip: null }} assumptions={assumptions} months={[]} month="" onMonth={none}
        hubFilter="" onHubFilter={none} canEdit onSave={none} single={{ hub_id: '', drop_point_id: '', hour: 19 }} onSingle={none} hubs={[]} drops={[]} />,
    );
    expect(screen.getByRole('heading', { name: 'The bike gets there first here' })).toBeInTheDocument();
    expect(screen.getByText('10.0 min later')).toBeInTheDocument();
    expect(screen.getByText('₹10.00 more by drone')).toBeInTheDocument();
  });

  it('S8-M1: with reduce motion the race does not play and has no replay', () => {
    setMotionPref('reduced');
    const { container } = render(<MemoryRouter><DesignPage id="S8x-01" /></MemoryRouter>);
    expect(screen.getByText('18.6 min sooner')).toBeInTheDocument();
    expect(container.querySelector('.race')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Replay' })).not.toBeInTheDocument();
  });
});

describe('S8-FE-02 hub planner', () => {
  it('shows the current and suggested hubs with coverage numbers', async () => {
    setMotionPref('reduced'); // jsdom frames do not advance the number roll
    show('S8x-02');
    expect(screen.getByText('Suggested A')).toBeInTheDocument();
    expect(screen.getByText('Suggested B')).toBeInTheDocument();
    expect(await screen.findByText('89%', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText('Chandkheda')).toBeInTheDocument();
  });
});

describe('S8-FE-04 photo checks', () => {
  it('puts the failed check first, in plain words, with both photos', () => {
    show('S8x-04');
    expect(screen.getByText('3 photos to check')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Almost the same as a photo from 3 days ago' })).toBeInTheDocument();
    const rows = within(screen.getByLabelText('What we found')).getAllByRole('listitem').map((li) => li.textContent);
    expect(rows[0]).toContain('New photo');
    expect(rows[0]).toContain('98% alike');
    expect(screen.getByAltText('This delivery')).toBeInTheDocument();
    expect(screen.getByAltText('Earlier delivery')).toBeInTheDocument();
    expect(screen.getByText('Placeholder pictures')).toBeInTheDocument();
    expect(screen.getByText('Earlier, SD-1993, Wed 17 Feb')).toBeInTheDocument();
    expect(screen.getByText('This delivery, today 17:04')).toBeInTheDocument();
  });

  it('keeps model scores under Details of each check', () => {
    show('S8x-04');
    expect(screen.queryByText(/hash bits differ/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Details of each check/ }));
    expect(screen.getByText(/1 of 64 hash bits differ/)).toBeInTheDocument();
  });

  it('the first action is to ask the rider by name; a person decides', () => {
    show('S8x-04');
    expect(screen.getByRole('button', { name: 'Ask Rakesh' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Looks fine' })).toBeEnabled();
    expect(screen.getByText(/A person decides. Ask the rider first/)).toBeInTheDocument();
  });

  it('keys 1 and 2 decide and the arrows move to the next photo', () => {
    const onDecide = vi.fn();
    const onSelect = vi.fn();
    const rows = [1, 2, 3].map((n) => ({ id: `pod_${n}`, order_id: `SD-${n}`, courier: 'Rakesh (bike)', result: 'REVIEW', reasons: ['NO_PACKAGE'], decision: null, created_at: '2027-02-20T11:34:00Z', place: 'Door' }));
    const detail = { ...rows[0], url: 'x.png', captured_at: '2027-02-20T11:32:00Z', earlier: null, checks: [{ code: 'NO_PACKAGE', passed: false, value: 0.1 }] };
    render(<PhotoChecksView rows={rows} waiting={3} selected="pod_1" onSelect={onSelect} detail={detail} onDecide={onDecide} />);
    fireEvent.keyDown(window, { key: '2' });
    expect(onDecide).toHaveBeenLastCalledWith('ask_rider');
    fireEvent.keyDown(window, { key: '1' });
    expect(onDecide).toHaveBeenLastCalledWith('looks_fine');
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(onSelect).toHaveBeenLastCalledWith('pod_2');
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(onSelect).not.toHaveBeenCalledWith('pod_0');
  });

  it('switches between slide, side by side and overlay', () => {
    show('S8x-04');
    fireEvent.click(screen.getByRole('button', { name: 'Side by side' }));
    expect(screen.queryByLabelText('Drag to compare')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Slide' }));
    fireEvent.change(screen.getByLabelText('Drag to compare'), { target: { value: '20' } });
    expect((screen.getByLabelText('Drag to compare') as HTMLInputElement).value).toBe('20');
  });

  it('has no scan line and no tick-in; with reduced motion everything is still shown', () => {
    setMotionPref('reduced');
    show('S8x-04');
    expect(document.querySelector('.bg-d-link.h-0\\.5')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Overlay' }));
    expect(screen.getByAltText('Earlier delivery')).toBeInTheDocument();
    expect(screen.getByLabelText('Failed')).toBeInTheDocument();
  });

  it('has an empty state', () => {
    render(<PhotoChecksView rows={[]} waiting={0} selected={null} onSelect={() => {}} onDecide={() => {}} />);
    expect(screen.getByText(/No delivery photos yet/)).toBeInTheDocument();
  });
});

describe('S8-FE-04 picture addresses', () => {
  it('API file paths go to the API; bundled or absolute addresses are left alone', () => {
    show('S8x-04');
    const srcs = screen.getAllByRole('img').map((i) => i.getAttribute('src') ?? '');
    expect(srcs.length).toBeGreaterThan(1);
    expect(srcs.every((s) => !s.startsWith('http://localhost:8000/assets'))).toBe(true);
  });
});
