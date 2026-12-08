type NotImplementedStateProps = {
  title: string;
  description: string;
  statusLabel?: string;
};

export function NotImplementedState({
  title,
  description,
  statusLabel = "Not implemented",
}: NotImplementedStateProps) {
  return (
    <section className="empty-state" aria-labelledby="page-title">
      <p className="eyebrow">Phase 1 app shell · {statusLabel}</p>
      <h1 id="page-title">{title}</h1>
      <p>{description}</p>
      <p className="privacy-note">
        No feature, personal data, invented progress, or placeholder action is
        presented as working.
      </p>
    </section>
  );
}
