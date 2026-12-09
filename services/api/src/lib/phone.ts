import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { config } from './config.js';
import { AppError } from './errors.js';

export interface ParsedPhone {
  e164: string; // +919812345678
  countryCode: string; // 91
  national: string; // 9812345678
}

// Validate against ALLOWED_PHONE_PREFIXES and E.164. +91 only by default;
// staging may set +91,+1. Throws 422 INVALID_PHONE on anything else.
export function validatePhone(raw: string): ParsedPhone {
  const prefixes = config.allowedPhonePrefixes;
  const trimmed = raw.trim();
  if (!prefixes.some((p) => trimmed.startsWith(p))) {
    throw new AppError(422, 'INVALID_PHONE', `Phone must start with one of: ${prefixes.join(', ')}`);
  }
  const parsed = parsePhoneNumberFromString(trimmed);
  if (!parsed || !parsed.isValid()) {
    throw new AppError(422, 'INVALID_PHONE', 'Phone number is not valid');
  }
  return { e164: parsed.number, countryCode: parsed.countryCallingCode, national: parsed.nationalNumber };
}
