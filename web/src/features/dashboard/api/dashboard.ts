import { DashboardFiltersState, DashboardResponse } from '../types';

const buildQueryParams = (filters: DashboardFiltersState & { page?: number }) => {
  const params = new URLSearchParams();
  params.set('period', filters.period);
  if (filters.channelId) {
    params.set('channelId', filters.channelId);
  }
  if (filters.page) {
    params.set('page', String(filters.page));
  }
  return params.toString();
};

export const fetchDashboard = async (
  filters: DashboardFiltersState,
  page: number
): Promise<DashboardResponse> => {
  const query = buildQueryParams({ ...filters, page });
  const response = await fetch(`/api/analytics/dashboard?${query}`);

  if (!response.ok) {
    throw new Error('Failed to load dashboard data');
  }

  return response.json() as Promise<DashboardResponse>;
};
