import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Panel from '../shared/Panel.jsx'

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  return <div className="chart-tooltip"><p>{label}</p><strong>{item.completed} of {item.scheduled} completed · {item.percent}%</strong></div>
}

export default function WeeklyCompletionChart({ data, className = '' }) {
  return (
    <Panel title="Weekly habit completion" subtitle="Your daily progress this week" className={className}>
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 5, left: -22, bottom: 0 }} barSize={20}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: '#ffffff08' }} />
            <Bar dataKey="completed" fill="#9383f4" radius={[5, 5, 1, 1]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  )
}
