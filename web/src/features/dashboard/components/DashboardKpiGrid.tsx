import { KpiMetric } from '../types';
import { DashboardKpiCard } from './DashboardKpiCard';

export const DashboardKpiGrid = ({ metrics }: { metrics: KpiMetric[] }) => {
  return (
    <section className="dashboard-kpi-grid">
      {metrics.map((metric) => (
        <DashboardKpiCard key={metric.id} metric={metric} />
      ))}
    </section>
  );
};
