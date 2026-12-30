import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Panel from '../shared/Panel.jsx'

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return <div className="chart-tooltip"><p>{label}</p><strong>{payload[0].value}% completion</strong></div>
}

export default function MonthlyProgressChart({ data, className = '', title = 'Monthly progress', subtitle = 'Completion rate across this month' }) {
  return (
    <Panel title={title} subtitle={subtitle} className={className}>
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 8, left: -22, bottom: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" axisLine={false} tickLine={false} interval="preserveStartEnd" />
            <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`} />
            <Tooltip content={<ChartTooltip />} />
            <Line connectNulls={false} type="monotone" dataKey="percent" stroke="#65d5a2" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#65d5a2', stroke: '#17171d', strokeWidth: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  )
}
