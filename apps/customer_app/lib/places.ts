// How a drop point from the API reads in the RC-02 design. Nothing is filled in that the API lacks.
import type { DropPoint } from './catalog';
import type { Place } from '../components/design/RC02';
import type { TFn } from './i18n';

export const distance = (m: number) =>
  m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;

export function reasonText(t: TFn, reason: string | null): string {
  if (reason === 'DROP_POINT_RESTRICTED') return t('reasonRestricted');
  if (reason === 'NO_ROUTE') return t('reasonNoRoute');
  return reason ?? t('reasonUnknown');
}

export function toPlace(t: TFn, o: DropPoint): Place {
  const [from, to] = (o.opening_hours ?? '').split('-');
  const allDay = from === '00:00' && (to === '23:59' || to === '24:00');
  const hours = allDay ? t('openAllDay') : from && to ? t('openRange', { from, to }) : null;
  const kind = o.type === 'locker' ? 'locker' : o.type === 'society_gate' ? 'society' : 'desk';
  const what = t(
    o.type === 'locker'
      ? 'placeLocker'
      : o.type === 'society_gate'
        ? 'placeDesk'
        : o.type === 'pharmacy'
          ? 'placePharmacy'
          : o.type === 'hospital'
            ? 'placeHospital'
            : 'placeRooftop',
  );
  const doors = o.locker.has_locker ? t('doorsFree', { n: o.locker.slots_free }) : null;
  return {
    id: o.id,
    name: o.name,
    kind,
    distance: o.walking_distance_m == null ? undefined : distance(o.walking_distance_m),
    lines: [[what, hours, doors].filter(Boolean).join(', ')],
    warning: o.serviceable ? undefined : reasonText(t, o.unserviceable_reason),
    disabled: !o.serviceable,
  };
}
