// S3-UI-01 SimulatedBadge: "Simulated data" chip + link to the model card.
export function SimulatedBadge() {
  return (
    <span className="inline-flex h-7 items-center gap-2 rounded-lg bg-d-raised px-2 text-[12px] font-bold text-d-muted">
      Simulated data
      <a
        href={`${import.meta.env.BASE_URL}model-card-demand.md`}
        target="_blank"
        rel="noreferrer"
        className="font-semibold text-d-link underline"
      >
        About this data
      </a>
    </span>
  );
}
