export function Placeholder({ title, sprint }: { title: string; sprint?: string }) {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-text/60">Coming in Sprint {sprint ?? 'X'}</p>
    </div>
  );
}
