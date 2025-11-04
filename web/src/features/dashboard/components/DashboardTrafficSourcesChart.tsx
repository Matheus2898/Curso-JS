import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { TrafficSourceDatum } from '../types';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#5F27CD', '#FF6B6B'];

export const DashboardTrafficSourcesChart = ({
  data
}: {
  data: TrafficSourceDatum[];
}) => (
  <section className="dashboard-panel">
    <header>
      <h3>Fontes de tráfego</h3>
    </header>
    <ResponsiveContainer width="100%" height={320}>
      <PieChart>
        <Pie data={data} dataKey="percentage" nameKey="source" cx="50%" cy="50%" outerRadius={100}>
          {data.map((entry, index) => (
            <Cell key={entry.source} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
      </PieChart>
    </ResponsiveContainer>
  </section>
);
