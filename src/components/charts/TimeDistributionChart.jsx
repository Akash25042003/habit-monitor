import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import Panel from '../shared/Panel.jsx'

const COLORS = ['#9b8cff', '#67a9ff', '#56d6a0', '#ffae68', '#e889c6', '#61c8ca']

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return <div className="chart-tooltip"><p>{payload[0].name}</p><strong>{payload[0].value} hrs / week</strong></div>
}

export default function TimeDistributionChart({ data, className = '' }) {
  const weeklyData = data.map((item) => ({ ...item, hours: Number((item.minutes / 60).toFixed(1)) }))
  const total = weeklyData.reduce((sum, item) => sum + item.hours, 0)
  return (
    <Panel title="Time distribution" subtitle="Estimated weekly time by category" className={className}>
      {weeklyData.length ? (
        <div className="donut-layout">
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={weeklyData} dataKey="hours" nameKey="name" innerRadius="62%" outerRadius="82%" paddingAngle={4} stroke="none">
                  {weeklyData.map((item, index) => <Cell key={item.name} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center"><strong>{total.toFixed(1)}</strong><span>hrs / week</span></div>
          </div>
          <div className="legend-list">
            {weeklyData.map((item, index) => (
              <div className="legend-row" key={item.name}>
                <span className="legend-name"><i className="legend-dot" style={{ background: COLORS[index % COLORS.length] }} />{item.name}</span>
                <strong>{item.hours}h</strong>
              </div>
            ))}
          </div>
        </div>
      ) : <div className="empty-state">Add habits to see your time distribution.</div>}
    </Panel>
  )
}
