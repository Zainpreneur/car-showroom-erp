import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

function hrefFor(
  pathname: string,
  params: Record<string, string | undefined>,
  page: number,
) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  search.set("page", String(page));
  return `${pathname}?${search.toString()}`;
}

export function Pagination({
  pathname,
  params,
  page,
  pageCount,
  total,
}: {
  pathname: string;
  params: Record<string, string | undefined>;
  page: number;
  pageCount: number;
  total: number;
}) {
  if (pageCount <= 1) {
    return <p className="px-5 py-3 text-xs text-muted-foreground">{total} record{total === 1 ? "" : "s"}</p>;
  }

  const current = Math.min(Math.max(page, 1), pageCount);
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    (candidate) => candidate === 1 || candidate === pageCount || Math.abs(candidate - current) <= 1,
  );

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3">
      <p className="text-xs text-muted-foreground">
        Page {current} of {pageCount} · {total} records
      </p>
      <ul className="flex items-center gap-1">
        <li>
          {current > 1 ? (
            <Link
              href={hrefFor(pathname, params, current - 1)}
              aria-label="Previous page"
              className="grid h-8 w-8 place-items-center rounded-md border border-border hover:bg-muted"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span className="grid h-8 w-8 place-items-center rounded-md border border-border opacity-40">
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </li>
        {pages.map((candidate, index) => (
          <li key={candidate} className="flex items-center gap-1">
            {index > 0 && candidate - pages[index - 1] > 1 ? (
              <span className="px-1 text-xs text-muted-foreground">…</span>
            ) : null}
            <Link
              href={hrefFor(pathname, params, candidate)}
              aria-current={candidate === current ? "page" : undefined}
              className={cn(
                "grid h-8 min-w-8 place-items-center rounded-md border px-2 text-xs font-medium",
                candidate === current
                  ? "border-primary bg-primary text-white"
                  : "border-border hover:bg-muted",
              )}
            >
              {candidate}
            </Link>
          </li>
        ))}
        <li>
          {current < pageCount ? (
            <Link
              href={hrefFor(pathname, params, current + 1)}
              aria-label="Next page"
              className="grid h-8 w-8 place-items-center rounded-md border border-border hover:bg-muted"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span className="grid h-8 w-8 place-items-center rounded-md border border-border opacity-40">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
