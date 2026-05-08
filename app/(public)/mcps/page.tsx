import { McpsClient } from '@/components/mcp/mcps-client';
import { SsrPaginationNav } from '@/components/seo/ssr-pagination-nav';
import { getMcpsPaginated, getMcpsStats } from '@/lib/prisma-helpers';
import type { Metadata } from 'next';
import { getBaseUrl } from '@/lib/metadata';

interface McpsPageProps {
  searchParams: Promise<{
    category?: string;
    query?: string;
    tags?: string;
    page?: string;
  }>;
}

export async function generateMetadata({ searchParams }: McpsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const hasFilters = params.category || params.query || params.tags || params.page;
  const baseUrl = getBaseUrl();
  const baseMcpsUrl = `${baseUrl}/mcps`;

  // If there are filters, add canonical tag pointing to base URL
  if (hasFilters) {
    return {
      title: 'MCP Servers - CopilotHub',
      description: 'Discover Model Context Protocol servers to extend your AI coding environment.',
      alternates: {
        canonical: baseMcpsUrl,
      },
      robots: {
        index: false, // Don't index filtered views
        follow: true,
      },
    };
  }

  // Base page - can be indexed
  return {
    title: 'MCP Servers - CopilotHub',
    description: 'Discover Model Context Protocol servers to extend your AI coding environment.',
    alternates: {
      canonical: baseMcpsUrl,
    },
  };
}

export default async function McpsPage({ searchParams }: McpsPageProps) {
  const params = await searchParams;
  const category = params.category || 'all';
  const query = params.query || '';
  const page = Math.max(parseInt(params.page || '1', 10) || 1, 1);

  // Fetch initial data on server
  const [mcpsData, statsData] = await Promise.all([
    getMcpsPaginated({
      limit: 20,
      page,
      category: category !== 'all' ? category : undefined,
      query: query || undefined,
    }),
    getMcpsStats(),
  ]);

  return (
    <>
      <McpsClient
        initialMcps={mcpsData.mcps}
        initialStats={statsData}
        initialHasMore={mcpsData.hasMore}
        initialOffset={mcpsData.nextOffset || 0}
      />
      <div className="mx-auto max-w-7xl px-4 pb-12">
        <SsrPaginationNav
          basePath="/mcps"
          currentPage={mcpsData.page}
          totalPages={mcpsData.totalPages}
          query={{ category: category !== 'all' ? category : undefined, query: query || undefined }}
        />
      </div>
    </>
  );
}
