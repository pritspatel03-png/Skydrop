import { describe, it, expect } from 'vitest';
import { applyNumKey, parseKg, MAX_KG } from './numpad';
import { weightStatus, kgToG, PACK_TOLERANCE_G } from './weight';
import { stepStatus, stepStates } from './steps';

describe('S3-UI-01 NumPad input rules', () => {
  const type = (keys: string[]) => keys.reduce(applyNumKey, '');

  it('allows only one dot', () => {
    expect(type(['1', '.', '5', '.'])).toBe('1.5');
  });
  it('allows at most two decimals', () => {
    expect(type(['1', '.', '2', '3', '4'])).toBe('1.23');
  });
  it('caps the value at 9.99 kg', () => {
    expect(type(['9', '.', '9', '9'])).toBe('9.99');
    expect(applyNumKey('9.99', '9')).toBe('9.99'); // further digits ignored
    expect(type(['1', '0'])).toBe('1'); // 10 would exceed 9.99
  });
  it('leads a bare dot with zero and strips a leading zero digit', () => {
    expect(applyNumKey('', '.')).toBe('0.');
    expect(applyNumKey('0', '5')).toBe('5');
    expect(applyNumKey('0', '.')).toBe('0.');
  });
  it('backspace removes the last character', () => {
    expect(applyNumKey('1.5', 'back')).toBe('1.');
    expect(applyNumKey('', 'back')).toBe('');
  });
  it('parseKg treats empty and bare dot as 0', () => {
    expect(parseKg('')).toBe(0);
    expect(parseKg('.')).toBe(0);
    expect(parseKg('1.5')).toBe(1.5);
    expect(MAX_KG).toBe(9.99);
  });
});

describe('S3-UI-01 WeightField tolerance', () => {
  it('is ok within +/- tolerance, under/over outside it', () => {
    expect(weightStatus(1000, 1000)).toBe('ok');
    expect(weightStatus(1000, 1000 - PACK_TOLERANCE_G)).toBe('ok');
    expect(weightStatus(1000, 1000 + PACK_TOLERANCE_G)).toBe('ok');
    expect(weightStatus(1000, 1000 - PACK_TOLERANCE_G - 1)).toBe('under');
    expect(weightStatus(1000, 1000 + PACK_TOLERANCE_G + 1)).toBe('over');
  });
  it('is empty when no value is entered', () => {
    expect(weightStatus(1000, null)).toBe('empty');
    expect(weightStatus(1000, NaN)).toBe('empty');
  });
  it('kgToG rounds to grams', () => {
    expect(kgToG(1.42)).toBe(1420);
  });
});

describe('S3-UI-01 StepList states', () => {
  it('marks steps done / now / next around the current index', () => {
    expect(stepStatus(0, 1)).toBe('done');
    expect(stepStatus(1, 1)).toBe('now');
    expect(stepStatus(2, 1)).toBe('next');
    expect(stepStates(3, 1)).toEqual(['done', 'now', 'next']);
  });
});
