import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';

const CHART_COLORS = ['#7c6af7', '#34d399', '#fbbf24', '#f87171', '#a599f8', '#60a5fa', '#f472b6', '#94a3b8'];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-label">{label}</p>
      <p className="chart-tooltip-value">{payload[0].value} min</p>
    </div>
  );
}

export default function StatsCharts({ stats }) {
  if (!stats) return null;

  const weeklyData = (stats.weekly || []).map((w) => ({
    name: w.week,
    minutes: w.mins,
  }));

  const activityData = Object.entries(stats.last30 || {})
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, mins]) => ({
      name: new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      minutes: mins,
    }));

  const topicData = Object.entries(stats.topicCount || {})
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6)
    .map(([name, value]) => ({ name, value }));

  const hasWeekly = weeklyData.some((d) => d.minutes > 0);
  const hasActivity = activityData.some((d) => d.minutes > 0);
  const hasTopics = topicData.length > 0;

  if (!hasWeekly && !hasActivity && !hasTopics) {
    return (
      <div className="charts-empty card">
        <p>Add study duration and topics to your entries to unlock charts.</p>
      </div>
    );
  }

  return (
    <div className="charts-grid">
      {hasActivity && (
        <div className="chart-card card">
          <h4 className="chart-title">Daily activity (last 14 days)</h4>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={activityData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="activityGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7c6af7" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#7c6af7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="name" tick={{ fill: '#4a4a5e', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#4a4a5e', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="minutes" stroke="#7c6af7" fill="url(#activityGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {hasWeekly && (
        <div className="chart-card card">
          <h4 className="chart-title">Weekly study time</h4>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="name" tick={{ fill: '#4a4a5e', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#4a4a5e', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="minutes" fill="#7c6af7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {hasTopics && (
        <div className="chart-card card chart-card-wide">
          <h4 className="chart-title">Topics breakdown</h4>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={topicData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
              >
                {topicData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#141418',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <ul className="chart-legend">
            {topicData.map((t, i) => (
              <li key={t.name}>
                <span className="legend-dot" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                {t.name} ({t.value})
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
