// Error-code -> friendly message. English now; structure ready for gu/hi.
export type Lang = 'en' | 'gu' | 'hi';

type MessageMap = Record<string, string>;

const en: MessageMap = {
  VALIDATION_ERROR: 'Please check the details and try again.',
  NOT_FOUND: 'We could not find that.',
  UNAUTHORIZED: 'Please sign in again.',
  FORBIDDEN: "You don't have access to that.",
  CONFLICT: 'That action conflicts with the current state.',
  RATE_LIMITED: 'Too many attempts. Please wait a moment.',
  ML_SERVICE_ERROR: 'A background service is busy. Please try again.',
  INTERNAL_ERROR: 'Something went wrong. Please try again.',
};

const messages: Record<Lang, MessageMap> = {
  en,
  gu: {}, // filled in Sprint 5 (S5-FE-02)
  hi: {},
};

const FALLBACK = 'Something went wrong. Please try again.';

// Typed error raised by the API client when the server returns the error format.
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
    public details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }

  // Friendly text for the given language, falling back to en then a generic line.
  friendly(lang: Lang = 'en'): string {
    return messages[lang]?.[this.code] ?? en[this.code] ?? FALLBACK;
  }
}

export function friendlyMessage(code: string, lang: Lang = 'en'): string {
  return messages[lang]?.[code] ?? en[code] ?? FALLBACK;
}
