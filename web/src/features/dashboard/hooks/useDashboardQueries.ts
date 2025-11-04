import { useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchDashboard } from '../api/dashboard';
import { DashboardFiltersState, DashboardResponse } from '../types';

const DASHBOARD_QUERY_KEY = 'dashboard';

export const useDashboardQueries = (filters: DashboardFiltersState) => {
  const queryKey = useMemo(() => [DASHBOARD_QUERY_KEY, filters], [filters]);

  const query = useInfiniteQuery<DashboardResponse, Error>({
    queryKey,
    queryFn: ({ pageParam = 1 }) => fetchDashboard(filters, pageParam),
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    staleTime: 1000 * 60 * 5
  });

  const merged = useMemo(() => {
    if (!query.data) {
      return undefined;
    }

    return query.data.pages.reduce<DashboardResponse | undefined>((acc, page) => {
      if (!acc) {
        return page;
      }

      return {
        ...page,
        page: page.page,
        totalPages: page.totalPages,
        kpis: acc.kpis,
        growth: [...acc.growth, ...page.growth],
        retention: acc.retention.length ? acc.retention : page.retention,
        trafficSources: acc.trafficSources.length ? acc.trafficSources : page.trafficSources,
        demographics: acc.demographics.length ? acc.demographics : page.demographics,
        videos: [...acc.videos, ...page.videos]
      };
    }, undefined);
  }, [query.data]);

  return {
    query,
    data: merged
  };
};
