import clsx from 'clsx';
import { KpiMetric } from '../types';
import { formatDelta, formatDuration, formatNumber, formatPercentage } from '../utils/format';

const getFormattedValue = (metric: KpiMetric) => {
  switch (metric.unit) {
    case 'percentage':
      return formatPercentage(metric.value);
    case 'time':
      return formatDuration(metric.value);
    default:
      return formatNumber(metric.value);
  }
};

const getFormattedPreviousValue = (metric: KpiMetric) => {
  switch (metric.unit) {
    case 'percentage':
      return formatPercentage(metric.previousValue);
    case 'time':
      return formatDuration(metric.previousValue);
    default:
      return formatNumber(metric.previousValue);
  }
};

export const DashboardKpiCard = ({ metric }: { metric: KpiMetric }) => {
  const deltaClassName = clsx('metric-delta', {
    positive: metric.delta > 0,
    negative: metric.delta < 0
  });

  return (
    <article className="dashboard-kpi-card">
      <header>
        <h3>{metric.label}</h3>
      </header>
      <div className="metric-value">{getFormattedValue(metric)}</div>
      <div className={deltaClassName}>{formatDelta(metric.delta)}</div>
      <footer>
        <small>Período anterior: {getFormattedPreviousValue(metric)}</small>
      </footer>
    </article>
  );
};
