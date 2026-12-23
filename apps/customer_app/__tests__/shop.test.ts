import { packArt, rupees } from '../lib/shop';

const p = (name: string, pack_size: string | null = null, needs_prescription = false) => ({
  name,
  pack_size,
  needs_prescription,
});

it('picks a drawing by the form of the pack', () => {
  expect(packArt(p('Paracetamol 650 mg', '15 tablets'))).toBe('tablet-strip-15');
  expect(packArt(p('Paracetamol 500 mg', '10 tablets'))).toBe('strip');
  expect(packArt(p('Cough syrup', '100 ml'))).toBe('syrup-carton');
  expect(packArt(p('Amoxicillin', '10 capsules', true))).toBe('prescription-page');
  expect(packArt(p('Thermometer'))).toBe('medicine-carton');
});

it('shows rupees as in the designs', () => {
  expect(rupees(3200)).toBe('₹32');
  expect(rupees(1450)).toBe('₹14.50');
});
