import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ApiError } from '@skydrop/shared';
import { Phone } from '../components/design/RC01';
import { requestOtp } from '../lib/auth';
import { useT } from '../lib/i18n';

// Allowed countries (matches the API's ALLOWED_PHONE_PREFIXES).
const COUNTRIES = [
  { cc: '+91', label: 'India', re: /^[6-9]\d{9}$/ },
  { cc: '+1', label: 'Canada', re: /^\d{10}$/ },
];

// RC-01 phone state -> POST /auth/otp/request.
export default function PhoneScreen() {
  const router = useRouter();
  const t = useT();
  const [country, setCountry] = useState(COUNTRIES[0]!);
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const digits = phone.replace(/\D/g, '');

  const send = async () => {
    setError(null);
    setBusy(true);
    try {
      const full = `${country.cc}${digits}`;
      const r = await requestOtp(full);
      router.push({
        pathname: '/verify',
        params: {
          request_id: r.request_id,
          phone: full,
          resend_after: String(r.resend_after),
          dev_otp: r.dev_otp ?? '',
        },
      });
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.code === 'INVALID_PHONE'
            ? t('invalidPhone')
            : e.message
          : t('couldNotSend'),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Phone
      countries={COUNTRIES}
      country={country.cc}
      onCountry={(cc) => {
        setCountry(COUNTRIES.find((x) => x.cc === cc)!);
        setPhone('');
        setError(null);
      }}
      phone={phone}
      onPhone={(v) => {
        const d = v.replace(/\D/g, '').slice(0, 10);
        setPhone(d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d);
        setError(null);
      }}
      error={error}
      busy={busy}
      canSend={country.re.test(digits) && !busy}
      onSend={send}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}
      onSos={() => router.push('/(tabs)/sos')}
    />
  );
}
