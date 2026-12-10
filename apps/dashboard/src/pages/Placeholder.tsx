export function Placeholder({ title, sprint }: { title: string; sprint?: string }) {
  return (
    <div className="p-8">
      <h1 className="font-head text-2xl font-bold text-d-text">{title}</h1>
      <p className="mt-2 text-d-muted">Coming in Sprint {sprint ?? 'X'}</p>
    </div>
  );
}
