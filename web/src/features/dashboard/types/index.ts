export type Period = '7d' | '28d' | '90d' | '365d';

export interface DashboardFiltersState {
  period: Period;
  channelId?: string;
}

export interface KpiMetric {
  id: 'views' | 'watchTime' | 'subscribers' | 'ctr';
  label: string;
  value: number;
  delta: number;
  previousValue: number;
  unit?: 'count' | 'percentage' | 'time';
}

export interface GrowthDatum {
  date: string;
  views: number;
  subscribers: number;
  revenue?: number;
}

export interface RetentionDatum {
  step: string;
  audienceRetention: number;
}

export interface TrafficSourceDatum {
  source: string;
  percentage: number;
}

export interface DemographicDatum {
  category: string;
  value: number;
}

export interface VideoSummary {
  id: string;
  title: string;
  views: number;
  watchTime: number;
  ctr: number;
  subscribers: number;
  publishedAt: string;
}

export interface DashboardResponse {
  kpis: KpiMetric[];
  growth: GrowthDatum[];
  retention: RetentionDatum[];
  trafficSources: TrafficSourceDatum[];
  demographics: DemographicDatum[];
  videos: VideoSummary[];
  page: number;
  totalPages: number;
}
