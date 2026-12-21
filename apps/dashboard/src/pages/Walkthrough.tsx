import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

// Isolate the supplied 1440 × 900 layouts from the live application's styles.
// These are read-only examples. No live mutations or telemetry are attached.
const templates = import.meta.glob<string>(
  '../../../../docs/screens/html/{O0[1-4],S3x-1[01],S4x-0[567],S5x-0[89],S5x-1[01],S6x-0[345]}.html',
  { query: '?raw', import: 'default', eager: true },
);
const screens: Record<string, string> = {
  O01: 'Live map',
  O02: 'Demand hotspots',
  O03: 'Peak time and stock',
  O04: 'Fleet overview',
  'S3x-10': 'Peak time',
  'S3x-11': 'Forecast unavailable',
  'S4x-05': 'Stock forecast',
  'S4x-06': 'Dispatch · drones off',
  'S4x-07': 'Confirm drones off',
  'S5x-08': 'Fleet and safety',
  'S5x-09': 'Supervisor overrides',
  'S5x-10': 'Delivery accuracy',
  'S5x-11': 'Reassign order',
  'S6x-03': 'Demo control',
  'S6x-04': 'Forecast reasons',
  'S6x-05': 'Pitch metrics',
};
const ids = Object.keys(screens);
const styles = `<style>
button,a{cursor:pointer}
button:hover,a:hover{filter:brightness(1.22)}
@media(prefers-reduced-motion:no-preference){
body{animation:enter .24s ease-out}
@keyframes enter{from{opacity:.3;transform:translateY(5px)}}
svg path[stroke-dasharray="9 7"]{animation:flow .9s linear infinite}
@keyframes flow{to{stroke-dashoffset:-16}}
svg rect[transform="rotate(45 412 368)"]{animation:flight 12s ease-in-out infinite alternate}
@keyframes flight{from{translate:-212px 192px}to{translate:58px -68px}}
svg circle[cx="510"][cy="420"]{animation:ride 7s ease-in-out infinite alternate}
@keyframes ride{from{translate:50px 0}to{translate:-50px 0}}
svg polyline{animation:plot .85s ease-out}
@keyframes plot{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
}
</style>`;
import { sandbox } from '../lib/sandbox';
const scale = () =>
  Math.min(window.innerWidth / 1440, (window.innerHeight - (sandbox ? 36 : 0)) / 900);
export default function Walkthrough() {
  const { screen = 'O01' } = useParams();
  const id = ids.includes(screen) ? screen : 'O01';
  const [zoom, setZoom] = useState(scale);
  const [hidden, setHidden] = useState(false);
  const navigate = useNavigate();
  const go = (target: string) => navigate('/preview/' + target);
  useEffect(() => {
    const resize = () => setZoom(scale());
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  const html = templates['../../../../docs/screens/html/' + id + '.html'];
  function bind(doc: Document) {
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setHidden(false);
    });
    doc.addEventListener('click', (event) => {
      setHidden(false);
      const target = (event.target as Element).closest('a,button');
      if (!target) return;
      event.preventDefault();
      const href = target.getAttribute('href') ?? '';
      const destination = ids.find((key) => href.startsWith(key));
      if (destination) return go(destination);
      if (href.startsWith('S2x-05')) return go('S5x-11');
      const label = target.textContent?.trim().toLowerCase() ?? '';
      if (label.includes('turn drones off')) go('S4x-06');
      else if (label.includes('drones on')) go('S4x-07');
      else if (label.includes('drones off') || label.includes('keep drones') || label === 'cancel')
        go('O01');
      else if (label.includes('run forecast') || label.includes('run now')) go('S3x-10');
    });
  }
  return (
    <div className="grid h-full place-items-center overflow-hidden bg-d-bg">
      <div style={{ width: 1440 * zoom, height: 900 * zoom }}>
        <iframe
          key={id}
          title={screens[id] + ' · simulated'}
          sandbox="allow-same-origin"
          width="1440"
          height="900"
          style={{ transform: 'scale(' + zoom + ')', transformOrigin: 'top left', border: 0 }}
          srcDoc={html.replace('</head>', styles + '</head>')}
          onLoad={(e) => {
            const doc = e.currentTarget.contentDocument;
            if (doc) bind(doc);
          }}
        />
      </div>
      {!hidden && (
        <div className="fixed bottom-2 right-3 flex items-center gap-3 rounded-xl border border-d-line bg-d-panel px-3 py-2 text-xs text-d-muted shadow-lg">
          <button
            title="Hide controls · Click the screen to restore"
            aria-label="Hide controls"
            onClick={() => setHidden(true)}
          >
            ⛶
          </button>
          <span>Simulation</span>
          <button
            aria-label="Previous screen"
            onClick={() => go(ids[(ids.indexOf(id) + ids.length - 1) % ids.length])}
          >
            ◀
          </button>
          <select
            className="bg-d-panel text-d-text"
            aria-label="Example screen"
            value={id}
            onChange={(e) => go(e.target.value)}
          >
            {ids.map((key) => (
              <option key={key} value={key}>
                {screens[key]}
              </option>
            ))}
          </select>
          <button
            aria-label="Next screen"
            onClick={() => go(ids[(ids.indexOf(id) + 1) % ids.length])}
          >
            ▶
          </button>
          <Link className="text-d-link" to="/">
            Exit
          </Link>
        </div>
      )}
    </div>
  );
}
