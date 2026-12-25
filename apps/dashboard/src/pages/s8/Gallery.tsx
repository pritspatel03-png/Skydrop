// S8-UI-00: gallery states with fixed simulated numbers that match the reference pictures.
import { Sidebar } from '../../components/Sidebar';
import { PhotoChecksView, type PhotoDetail, type PhotoRow } from './PhotoChecks';
import { PICTURES } from './placeholders';

const nothing = () => {};
function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="night flex h-screen bg-d-bg text-d-text">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-hidden">{children}</main>
    </div>
  );
}

// Same data as the reference picture: Sat 20 Feb 2027, 71 photos today, 3 to check.
const NOW = '2027-02-20T12:00:00Z';
const row = (n: number, result: string, reasons: string[], thumbnail_url: string): PhotoRow => ({
  id: `pod_${n}`, order_id: `SD-${n}`, courier: 'Rakesh (bike)', result, reasons, decision: null,
  created_at: '2027-02-20T11:34:00Z', place: 'Satellite door', thumbnail_url,
});
const toCheck = [
  row(2401, 'REVIEW', ['REUSED_PHOTO'], PICTURES.review[0]),
  row(2396, 'REVIEW', ['NO_PACKAGE'], PICTURES.review[1]),
  row(2389, 'REVIEW', ['FAR_FROM_DROP'], PICTURES.review[2]),
];
const fineNumbers = [2399, 2397, 2393, 2391, 2388, 2385, ...Array.from({ length: 62 }, (_, i) => 2380 - i)];
const fine = fineNumbers.map((n, i) => row(n, 'OK', [], PICTURES.fine[i % 6]));
const rows = [...toCheck, ...fine];
const detail: PhotoDetail = {
  ...toCheck[0], url: PICTURES.today, captured_at: '2027-02-20T11:32:00Z', similarity: 0.98,
  earlier: { ...row(1993, 'OK', [], PICTURES.earlier), created_at: '2027-02-17T11:30:00Z', url: PICTURES.earlier },
  checks: [
    { code: 'NO_PACKAGE', passed: true, value: 0.91 }, { code: 'REUSED_PHOTO', passed: false, value: 1 },
    { code: 'FAR_FROM_DROP', passed: true, value: 18 }, { code: 'TIME_MISMATCH', passed: true, value: 2 },
  ],
};

export const S8_GALLERIES: Record<string, () => JSX.Element> = {
  'S8x-04': () => (
    <Frame>
      <PhotoChecksView rows={rows} waiting={3} selected={rows[0].id} onSelect={nothing} detail={detail} onDecide={nothing} placeholder now={NOW} />
    </Frame>
  ),
};
