import { BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

function PerformanceChart({ data }) {
  const chartData = Object.entries(data).map(([subject, score]) => ({ subject, score }));

  return (
    <BarChart width={400} height={300} data={chartData}>
      <XAxis dataKey="subject" />
      <YAxis />
      <Tooltip />
      <Bar dataKey="score" fill="#8884d8" />
    </BarChart>
  );
}

export default PerformanceChart;