import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip
} from 'recharts';
import { DemographicDatum } from '../types';

export const DashboardDemographicsChart = ({ data }: { data: DemographicDatum[] }) => (
  <section className="dashboard-panel">
    <header>
      <h3>Demografia</h3>
    </header>
    <ResponsiveContainer width="100%" height={320}>
      <RadarChart data={data} outerRadius={120}>
        <PolarGrid />
        <PolarAngleAxis dataKey="category" />
        <PolarRadiusAxis angle={30} domain={[0, 100]} />
        <Radar name="Audiência" dataKey="value" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
        <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
      </RadarChart>
    </ResponsiveContainer>
  </section>
);
