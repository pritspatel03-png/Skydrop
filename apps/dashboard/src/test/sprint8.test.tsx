import { describe, it, expect, vi, afterEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { S8_GALLERIES } from '../pages/s8/Gallery';
import { CompareView, gap, type Assumptions } from '../pages/s8/Compare';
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
    fireEvent.change(screen.getByLabelText('Bike cost per delivery (₹)'), { target: { value: '55' } });
    fireEvent.click(screen.getByRole('button', { name: 'Recalculate' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ bike_cost_per_delivery_inr: 55 }));
  });

  it('assumptions are always visible, and the data is labelled simulated', () => {
    show('S8x-01');
    expect(screen.getByText('Assumptions (always shown)')).toBeInTheDocument();
    expect(screen.getByLabelText('Drones per operator')).toHaveValue(5);
    expect(screen.getByText('Simulated data')).toBeInTheDocument();
  });

  it('says dearer rather than cheaper when the drone costs more', () => {
    expect(gap(50, 40, 'cheaper', 'dearer')).toBe('25% dearer');
    expect(gap(36, 44, 'cheaper', 'dearer')).toBe('18% cheaper');
  });

  it('S8-M1: with reduce motion the final numbers show at once and nothing animates', () => {
    setMotionPref('reduced');
    const animate = vi.fn();
    const before = Element.prototype.animate;
    Element.prototype.animate = animate;
    show('S8x-01');
    expect(screen.getByLabelText('Average time')).toHaveTextContent('10.8');
    expect(animate).not.toHaveBeenCalled();
    Element.prototype.animate = before;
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
  it('lists reasons, shows both photos and the four checks', () => {
    show('S8x-04');
    expect(screen.getByText('Looks like an earlier photo')).toBeInTheDocument();
    expect(screen.getAllByRole('img')).toHaveLength(2);
    expect(screen.getByLabelText('Failed')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ask rider' })).toBeEnabled();
  });

  it('has an empty state', () => {
    render(<PhotoChecksView rows={[]} waiting={0} selected={null} onSelect={() => {}} onDecide={() => {}} />);
    expect(screen.getByText(/No delivery photos yet/)).toBeInTheDocument();
  });
});
