import { toPlace } from '../lib/places';
import type { DropPoint } from '../lib/catalog';
import type { TFn } from '../lib/i18n';

const t: TFn = (key, vars) => `${key}${vars ? JSON.stringify(vars) : ''}`;
const point: DropPoint = {
  id: 'dp_1',
  name: 'Gate',
  type: 'society_gate',
  location: { lat: 23, lng: 72 },
  hub_id: 'hub_1',
  serviceable: true,
  unserviceable_reason: null,
  opening_hours: '06:00-23:00',
  locker: { has_locker: false, slots_free: 0 },
};

it('shows only what the API returns', () => {
  const place = toPlace(t, point);
  expect(place.distance).toBeUndefined();
  expect(place.lines).toEqual(['placeDesk, openRange{"from":"06:00","to":"23:00"}']);
  expect(place.disabled).toBe(false);
});

it('blocks an unserviceable point and says why', () => {
  const place = toPlace(t, {
    ...point,
    serviceable: false,
    unserviceable_reason: 'NO_ROUTE',
    walking_distance_m: 2100,
  });
  expect(place).toMatchObject({ disabled: true, warning: 'reasonNoRoute', distance: '2.1 km' });
});
