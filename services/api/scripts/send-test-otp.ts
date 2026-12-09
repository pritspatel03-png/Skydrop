/**
 * Send ONE real OTP using the current env (SMS_PROVIDER etc), so you can test a
 * provider by hand. Optionally verify it in the same run.
 *
 *   npx tsx scripts/send-test-otp.ts +919812345678          # just send
 *   npx tsx scripts/send-test-otp.ts +919812345678 482193   # send + verify
 *
 * Uses the configured DATABASE_URL (writes an otp_requests row). With a real
 * provider (verifynow) this sends a real SMS — mind the per-OTP cost.
 */
import { requestOtp, verifyOtp } from '../src/services/auth.js';
import { config } from '../src/lib/config.js';

async function main() {
  const phone = process.argv[2];
  const code = process.argv[3];
  if (!phone) {
    console.error('usage: tsx scripts/send-test-otp.ts <phone> [code]');
    process.exit(1);
  }
  console.log(`provider=${config.SMS_PROVIDER} env=${config.APP_ENV} -> sending to ${phone}`);
  const sent = await requestOtp({ phone, app: 'customer', ip: 'cli', userAgent: 'send-test-otp' });
  console.log('sent:', JSON.stringify(sent));

  if (code) {
    const res = await verifyOtp({ request_id: sent.request_id, phone, otp: code, ip: 'cli', device: { platform: 'cli' } });
    console.log('verified. user:', res.user.id, 'is_new:', res.user.is_new);
  } else {
    console.log('No code given; re-run with the code as the 2nd arg to verify.');
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('FAILED:', err?.code ?? '', err?.message ?? err);
    process.exit(1);
  });
