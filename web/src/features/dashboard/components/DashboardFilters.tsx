import { ChangeEvent } from 'react';
import { DashboardFiltersState, Period } from '../types';

interface DashboardFiltersProps {
  filters: DashboardFiltersState;
  availableChannels: Array<{ id: string; name: string }>;
  onChange: (filters: DashboardFiltersState) => void;
}

const periodLabels: Record<Period, string> = {
  '7d': 'Últimos 7 dias',
  '28d': 'Últimos 28 dias',
  '90d': 'Últimos 90 dias',
  '365d': 'Últimos 365 dias'
};

export const DashboardFilters = ({
  filters,
  availableChannels,
  onChange
}: DashboardFiltersProps) => {
  const handlePeriodChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...filters, period: event.target.value as Period });
  };

  const handleChannelChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const channelId = event.target.value || undefined;
    onChange({ ...filters, channelId });
  };

  return (
    <div className="dashboard-filters">
      <label>
        Período
        <select value={filters.period} onChange={handlePeriodChange}>
          {Object.entries(periodLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Canal
        <select value={filters.channelId ?? ''} onChange={handleChannelChange}>
          <option value="">Todos os canais</option>
          {availableChannels.map((channel) => (
            <option key={channel.id} value={channel.id}>
              {channel.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
};
