import Link from 'next/link';

type QueryValue = string | number | undefined;

interface SsrPaginationNavProps {
  basePath: string;
  currentPage: number;
  totalPages: number;
  query?: Record<string, QueryValue>;
}

function buildHref(basePath: string, page: number, query: Record<string, QueryValue>) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === '' || key === 'page') continue;
    params.set(key, String(value));
  }

  if (page > 1) {
    params.set('page', String(page));
  }

  const queryString = params.toString();
  return queryString ? `${basePath}?${queryString}` : basePath;
}

export function SsrPaginationNav({
  basePath,
  currentPage,
  totalPages,
  query = {},
}: SsrPaginationNavProps) {
  if (totalPages <= 1) return null;

  const pagesToShow = new Set<number>([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  const pageItems = Array.from(pagesToShow)
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center gap-2">
      {currentPage > 1 && (
        <Link
          href={buildHref(basePath, currentPage - 1, query)}
          className="rounded border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:border-slate-500"
        >
          Previous
        </Link>
      )}
      {pageItems.map((page, idx) => (
        <span key={page} className="flex items-center gap-2">
          {idx > 0 && pageItems[idx - 1] < page - 1 ? <span className="px-1 text-slate-500">...</span> : null}
          <Link
            href={buildHref(basePath, page, query)}
            aria-current={page === currentPage ? 'page' : undefined}
            className={`rounded border px-3 py-1.5 text-sm ${
              page === currentPage
                ? 'border-sky-500 bg-sky-500/20 text-sky-300'
                : 'border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            {page}
          </Link>
        </span>
      ))}
      {currentPage < totalPages && (
        <Link
          href={buildHref(basePath, currentPage + 1, query)}
          className="rounded border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:border-slate-500"
        >
          Next
        </Link>
      )}
    </nav>
  );
}
