import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import Panel from '../shared/Panel.jsx'

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return <div className="chart-tooltip"><p>{payload[0].name}</p><strong>{payload[0].value} habits</strong></div>
}

export default function CategoryDonutChart({ data, className = '' }) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  return (
    <Panel title="Habit categories" subtitle="How your habits are distributed" className={className}>
      {data.length ? (
        <div className="donut-layout">
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="82%" paddingAngle={4} stroke="none">
                  {data.map((item) => <Cell key={item.name} fill={item.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center"><strong>{total}</strong><span>total habits</span></div>
          </div>
          <div className="legend-list">
            {data.map((item) => (
              <div className="legend-row" key={item.name}>
                <span className="legend-name"><i className="legend-dot" style={{ background: item.color }} />{item.name}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      ) : <div className="empty-state">Add a habit to see your categories.</div>}
    </Panel>
  )
}
