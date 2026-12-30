import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Panel from '../shared/Panel.jsx'

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p>{label}</p>
      {payload.map((item) => <div key={item.dataKey}><strong style={{ color: item.color }}>{item.name}: {item.value}</strong></div>)}
    </div>
  )
}

export default function DailyTrendChart({ data, className = '' }) {
  return (
    <Panel title="Daily completion trend" subtitle="Completed, missed, and skipped habits" className={className}>
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 5, left: -22, bottom: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="date" axisLine={false} tickLine={false} interval="preserveStartEnd" />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTooltip />} />
            <Area type="monotone" dataKey="completed" name="Completed" stroke="#56d6a0" fill="#56d6a01a" strokeWidth={2} />
            <Area type="monotone" dataKey="missed" name="Missed" stroke="#ff737e" fill="#ff737e12" strokeWidth={1.5} />
            <Area type="monotone" dataKey="skipped" name="Skipped" stroke="#8c8b98" fill="#8c8b9812" strokeWidth={1.5} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  )
}
