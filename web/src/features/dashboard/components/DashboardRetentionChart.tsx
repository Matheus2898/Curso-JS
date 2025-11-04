import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { RetentionDatum } from '../types';

export const DashboardRetentionChart = ({ data }: { data: RetentionDatum[] }) => (
  <section className="dashboard-panel">
    <header>
      <h3>Retenção de audiência</h3>
    </header>
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="step" />
        <YAxis domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
        <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
        <Bar dataKey="audienceRetention" radius={[4, 4, 0, 0]} fill="#8884d8" />
      </BarChart>
    </ResponsiveContainer>
  </section>
);
