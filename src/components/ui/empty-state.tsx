import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div role="status" className="flex flex-col items-center px-6 py-14 text-center">
      {icon ? (
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-muted text-muted-foreground">
          {icon}
        </span>
      ) : null}
      <h3 className="mt-3 text-sm font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
