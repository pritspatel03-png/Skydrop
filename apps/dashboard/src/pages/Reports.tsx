// RO-11 to RO-13: example pages for the pitch. The figures are typed in and the pages say so.
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { METRICS, REASONS, SCENES } from '../components/design/examples';
import { ReasonsView } from '../components/design/RO11';
import { DemoView, PitchView, type Metric } from '../components/design/RO12';

const TAG = 'Simulated example';
const slide = (m: Metric) => `## ${m.slide?.title ?? m.title}\n\n${m.ours[1]} against ${m.other[1]}\n\n**Simulated data, not real flights.** ${m.slide?.note ?? m.note}\n`;
const markdown = ['# Pitch metrics', 'Simulated example figures, not measured results.', ...METRICS.map(slide)].join('\n\n');

function Metrics() {
  const [chosen, setChosen] = useState(0);
  const [status, setStatus] = useState('');
  return (
    <PitchView
      tag={TAG}
      headline="Seven numbers for the pitch. None of them is from a real flight."
      rows={METRICS}
      chosen={chosen}
      onPick={(i) => {
        setChosen(i);
        setStatus('');
      }}
      foot="These are example figures typed in by the team. Replace them with measured results before you present."
      say="Also needs saying aloud: costs are our own estimates, and no drone partner has checked them."
      exportHref={'data:text/markdown;charset=utf-8,' + encodeURIComponent(markdown)}
      status={status}
      onCopy={() =>
        navigator.clipboard.writeText(slide(METRICS[chosen])).then(
          () => setStatus('Copied'),
          () => setStatus('Could not copy'),
        )
      }
    />
  );
}

const TICK = 250;
const LENGTH = 60000; // One scene at normal speed.
const LINE = [36, 872];

function Demo() {
  const [speed, setSpeed] = useState(5);
  const [active, setActive] = useState<string | null>(null);
  const [done, setDone] = useState(0); // 0 to 1
  const [log, setLog] = useState<{ time: string; text: string }[]>([]);
  const scene = SCENES.find((s) => s.id === active);
  const write = (text: string) => setLog((l) => [{ time: new Date().toLocaleTimeString('en-GB'), text }, ...l].slice(0, 8));

  useEffect(() => {
    if (!scene) return;
    const timer = window.setTimeout(() => {
      const next = Math.min(1, done + (TICK * speed) / LENGTH);
      const passed = (n: number) => Math.floor(n * scene.steps.length + 1e-9);
      for (let i = passed(done); i < passed(next); i++) write(scene.steps[i]);
      setDone(next);
      if (next === 1) setActive(null);
    }, TICK);
    return () => window.clearTimeout(timer);
  }, [scene, done, speed]);

  const [last, setLast] = useState(SCENES[0].id);
  const shown = SCENES.find((s) => s.id === last)!;
  const x = (part: number) => LINE[0] + (LINE[1] - LINE[0]) * part;
  const left = Math.ceil(((1 - done) * LENGTH) / speed / 1000);

  return (
    <DemoView
      tag={TAG}
      band={`Demo mode, ${speed} times speed. All data is simulated.`}
      headline={scene ? `${scene.title} is playing. ${left} s left.` : 'Choose a scene to play'}
      scenes={SCENES.map((s) => ({ ...s, play: 'Play' }))}
      playing={active ?? undefined}
      onPlay={(id) => {
        setLast(id);
        setActive(id);
        setDone(0);
        write(SCENES.find((s) => s.id === id)!.title + ' started');
      }}
      onStop={() => {
        if (scene) write(scene.title + ' stopped');
        setActive(null);
      }}
      beats={[{ x: x(0), title: 'You start it' }, ...shown.steps.map((title, i) => ({ x: x((i + 1) / shown.steps.length), title }))]}
      at={x(done)}
      hint="This plays on this page only. Live orders and drones do not change."
      log={log}
      speed={speed}
      onSpeed={setSpeed}
      speedText={`One scene takes ${LENGTH / 1000 / speed} s.`}
      resetText="Live orders and drones are not touched. It clears:"
      resets={['The scene that is playing', 'The live log', 'The speed, back to 5x']}
      onReset={() => {
        setActive(null);
        setDone(0);
        setSpeed(5);
        setLog([]);
      }}
    />
  );
}

export function Reports() {
  const { pathname } = useLocation();
  if (pathname === '/demo') return <Demo />;
  return pathname === '/metrics' ? <Metrics /> : <ReasonsView {...REASONS} tag={TAG} />;
}
