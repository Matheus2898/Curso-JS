import { useCallback, useMemo, useState } from 'react';
import { useDashboardQueries } from '../hooks/useDashboardQueries';
import { DashboardFiltersState, KpiMetric } from '../types';
import { DashboardFilters } from './DashboardFilters';
import { DashboardGrowthChart } from './DashboardGrowthChart';
import { DashboardRetentionChart } from './DashboardRetentionChart';
import { DashboardTrafficSourcesChart } from './DashboardTrafficSourcesChart';
import { DashboardDemographicsChart } from './DashboardDemographicsChart';
import { DashboardKpiGrid } from './DashboardKpiGrid';
import { DashboardVideosTable } from './DashboardVideosTable';

const DEFAULT_FILTERS: DashboardFiltersState = {
  period: '28d'
};

const AVAILABLE_CHANNELS = [
  { id: 'main', name: 'Canal principal' },
  { id: 'clips', name: 'Canal de cortes' }
];

export const DashboardView = () => {
  const [filters, setFilters] = useState<DashboardFiltersState>(DEFAULT_FILTERS);
  const { query, data } = useDashboardQueries(filters);

  const handleFiltersChange = useCallback((next: DashboardFiltersState) => {
    setFilters(next);
  }, []);

  const metrics = useMemo<KpiMetric[]>(() => data?.kpis ?? [], [data]);

  return (
    <div className="dashboard-view">
      <header className="dashboard-header">
        <div>
          <h1>Visão geral de analytics</h1>
          <p>Acompanhe o desempenho dos seus canais e vídeos em tempo real.</p>
        </div>
        <DashboardFilters
          filters={filters}
          availableChannels={AVAILABLE_CHANNELS}
          onChange={handleFiltersChange}
        />
      </header>

      {query.isLoading && <p>Carregando dados...</p>}
      {query.isError && <p>Não foi possível carregar os dados: {query.error?.message}</p>}

      {data && (
        <>
          <DashboardKpiGrid metrics={metrics} />
          <div className="dashboard-grid">
            <DashboardGrowthChart data={data.growth} />
            <DashboardRetentionChart data={data.retention} />
          </div>
          <div className="dashboard-grid">
            <DashboardTrafficSourcesChart data={data.trafficSources} />
            <DashboardDemographicsChart data={data.demographics} />
          </div>
          <DashboardVideosTable
            videos={data.videos}
            isLoadingMore={query.isFetchingNextPage}
            hasNextPage={Boolean(query.hasNextPage)}
            onLoadMore={() => query.fetchNextPage()}
          />
        </>
      )}
    </div>
  );
};
