import { expect, it } from 'vitest';
import { seasonDays } from '../pages/KiteMode';

it('shows eight days around today and marks Uttarayan', () => {
  const short = seasonDays('2027-01-10', '2027-01-17', '2027-01-14');
  expect(short.map((d) => d.when).join()).toBe('past,past,past,past,today,next,next,next');
  expect(short[4]).toMatchObject({ label: 'Thu 14', tag: 'Uttarayan' });
  const long = seasonDays('2027-01-01', '2027-01-31', '2027-01-31');
  expect(long).toHaveLength(8);
  expect(long[7]).toMatchObject({ label: 'Sun 31', when: 'today' });
  expect(seasonDays('2027-01-10', '2027-01-09', '2027-01-10')).toEqual([]);
});
