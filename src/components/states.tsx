import type { ReactNode } from "react";

type StateProps = {
  title: string;
  description?: string;
  children?: ReactNode;
};

export function LoadingState({
  title = "Loading",
  description = "Please wait while this section loads.",
}: Partial<StateProps>) {
  return (
    <section
      className="empty-state state-panel"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      <div className="loading-lines" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </section>
  );
}

export function EmptyState({ title, description, children }: StateProps) {
  return (
    <section className="empty-state state-panel">
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      {children}
    </section>
  );
}

export function SuccessState({ title, description, children }: StateProps) {
  return (
    <section className="empty-state state-panel success-state" role="status">
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      {children}
    </section>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "No information was changed. Try again or return later.",
  children,
  onRetry,
}: StateProps & { onRetry?: () => void }) {
  return (
    <section className="empty-state state-panel error-state" role="alert">
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      {children}
      {onRetry ? (
        <button className="retry-button" type="button" onClick={onRetry}>
          Retry
        </button>
      ) : null}
    </section>
  );
}
