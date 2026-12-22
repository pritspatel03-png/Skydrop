// Drawn object for empty states. The art has dark outlines, so it sits on a light sand tile.
const files = import.meta.glob('../assets/scenes/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export type SceneName =
  | 'bike-rider' | 'bottle' | 'carry-bag' | 'drone-side' | 'drone-top' | 'hub-roof' | 'ice-pack'
  | 'injection-pen' | 'insulated-box-closed' | 'insulated-box-open' | 'locker' | 'sachet' | 'strip';

export function Scene({ name, size = 120 }: { name: SceneName; size?: number }) {
  return (
    <div className="flex items-center justify-center rounded-card bg-sand p-3" style={{ width: size + 24, height: size + 24 }}>
      <img src={files[`../assets/scenes/${name}.svg`]} alt="" width={size} height={size} draggable={false} />
    </div>
  );
}

/** Drawn empty state: picture, one line saying what is missing, one line saying what to do. */
export function Empty({ scene, title, body, action, compact }: {
  scene: SceneName; title: string; body?: string; action?: React.ReactNode; compact?: boolean;
}) {
  return (
    <div role="status" className={`flex flex-col items-center gap-2 text-center ${compact ? 'py-6' : 'py-14'}`}>
      <Scene name={scene} size={compact ? 84 : 120} />
      <h3 className="mt-2 font-head text-[20px] text-d-text">{title}</h3>
      {body && <p className="max-w-sm text-[15px] leading-[22px] text-d-muted">{body}</p>}
      {action}
    </div>
  );
}
