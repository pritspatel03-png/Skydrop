// App is English-only. Strings live here so screens share one copy and can be
// re-localised later if needed. useT() keeps the same call sites as before.
const en = {
  enterMobile: 'Enter your mobile number',
  sendCodeInfo: 'We will send a 6-digit code by SMS. No password needed.',
  mobileNumber: 'Mobile number',
  neverShare: 'We never share your number.',
  needHelp: 'Need help?',
  sendCode: 'Send code',
  sending: 'Sending…',
  invalidPhone: 'Enter a valid mobile number.',
  couldNotSend: 'Could not send the code. Please try again.',
  enterCode: 'Enter the code',
  sentTo: 'Sent to {phone}',
  edit: 'Edit',
  devCode: 'Dev code: {code}',
  sixDigit: '6-digit code',
  verify: 'Verify',
  verifying: 'Verifying…',
  resendIn: 'Resend code in {time}',
  canResendNow: 'You can resend now',
  didntGet: "Didn't get the code? Resend",
  wrongCode: 'Wrong code, {n} tries left',
  expired: 'That code expired. Request a new one.',
  tooMany: 'Too many wrong tries. Request a new code.',
  alreadyUsed: 'That code was already used. Request a new one.',
  couldNotVerify: 'Could not verify. Please try again.',
};

const fill = (s: string, vars?: Record<string, string | number>) =>
  vars ? s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? '')) : s;

export type TFn = (key: keyof typeof en, vars?: Record<string, string | number>) => string;

export function useT(): TFn {
  return (key, vars) => fill(en[key] ?? String(key), vars);
}
