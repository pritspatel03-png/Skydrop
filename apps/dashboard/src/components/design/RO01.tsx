// RO-01 sign in to the ops dashboard. Sizes and colours are the design's.
import { useId, useState, type ReactNode } from 'react';
import { scenes } from './scenes-ro01';
import { Icon, Svg } from './Svg';

const city = scenes.city.replace('<svg', '<svg preserveAspectRatio="xMidYMax slice"');

export interface SignIn {
  phone: string;
  onPhone: (v: string) => void;
  /** Missing until a code has been sent. */
  code?: { value: string; onChange: (v: string) => void; sent: string; again: ReactNode; focused?: boolean };
  onChange: () => void;
  notice?: ReactNode;
  error?: string | null;
  submit: { label: string; disabled?: boolean };
  onSubmit: () => void;
  links?: ReactNode;
}

export function OpsLogin(p: SignIn) {
  const id = useId();
  const [focus, setFocus] = useState(p.code?.focused ?? false);
  return (
    <main className="op ops-login">
      <Svg xml={city} className="city" />
      <form
        aria-label="Sign in"
        className="mx-auto w-full max-w-[560px] px-8 pb-10 pt-14 min-[1100px]:px-16"
        onSubmit={(e) => {
          e.preventDefault();
          p.onSubmit();
        }}
      >
        <div data-testid="brand-logo">
          <Svg xml={scenes.logo} style={{ height: 42 }} />
        </div>
        <h1 className="j" style={{ marginTop: 66, fontSize: 42, lineHeight: '50px', fontWeight: 600 }}>
          The city is moving.
          <br />
          Sign in to watch it.
        </h1>
        <p className="dm" style={{ marginTop: 12, fontSize: 16, lineHeight: '22px' }}>
          Drones fly themselves. You step in when one needs you.
        </p>
        <label htmlFor={`${id}p`} className="s" style={{ display: 'block', marginTop: 40, fontSize: 14, lineHeight: '20px' }}>
          Your phone
        </label>
        <div className="flex items-center gap-3.5" style={{ marginTop: 8, height: 56, borderBottom: '2px solid #5C7294', fontSize: 20 }}>
          <span className="dm">+91</span>
          <input
            id={`${id}p`}
            className="n min-w-0 flex-1 bg-transparent font-semibold outline-none"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            value={p.phone}
            readOnly={!!p.code}
            onChange={(e) => p.onPhone(e.target.value)}
            autoFocus={!p.code}
          />
          {p.code && (
            <button type="button" className="lk" style={{ fontSize: 15 }} onClick={p.onChange}>
              Change
            </button>
          )}
        </div>
        {p.code && (
          <>
            <div className="flex justify-between" style={{ marginTop: 36, fontSize: 14, lineHeight: '20px' }}>
              <label htmlFor={`${id}c`} className="s">
                6-digit code
              </label>
              <span className="dm">{p.code.sent}</span>
            </div>
            <div className="code" data-focus={focus}>
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} aria-hidden="true" className="n" data-next={i === p.code!.value.length}>
                  {p.code!.value[i]}
                </span>
              ))}
              <input
                id={`${id}c`}
                aria-label="Verification code"
                autoComplete="one-time-code"
                inputMode="numeric"
                maxLength={6}
                value={p.code.value}
                onChange={(e) => p.code!.onChange(e.target.value.replace(/\D/g, ''))}
                onFocus={() => setFocus(true)}
                onBlur={() => setFocus(false)}
                autoFocus
              />
            </div>
            <div className="dm n" style={{ marginTop: 16, fontSize: 15, lineHeight: '22px' }}>
              {p.code.again}
            </div>
          </>
        )}
        {p.notice}
        {p.error && (
          <p role="alert" className="bad s" style={{ marginTop: 12, fontSize: 15, lineHeight: '22px' }}>
            {p.error}
          </p>
        )}
        <button className="mb w-full" disabled={p.submit.disabled} style={{ marginTop: 28, height: 60, borderRadius: 16, fontSize: 17 }}>
          {p.submit.label}
        </button>
        <div className="flex gap-3.5" style={{ marginTop: 56, borderTop: '1px solid #24344D', paddingTop: 19, fontSize: 14, lineHeight: '21px' }}>
          <Icon d="M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3" color="#9FB0C7" />
          <p className="dm">
            For dispatchers and admins only. You stay signed in while this tab is open. Every action you take is saved with your name.
          </p>
        </div>
        {p.links}
      </form>
    </main>
  );
}
