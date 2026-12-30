import Panel from '../shared/Panel.jsx'

export default function ConsistencyHeatmap({ data, className = '' }) {
  const consistency = data.length ? Math.round(data.reduce((total, day) => total + day.percent, 0) / data.length) : 0
  return (
    <Panel title="Habit consistency" subtitle="Your daily completion over the last 12 weeks" className={className}>
      <div className="heatmap" aria-label="Completion heatmap, last 12 weeks">
        {data.map((day) => (
          <div
            key={day.date}
            className={`heatmap-cell level-${day.level}`}
            title={`${day.date}: ${day.completed}/${day.scheduled} completed (${day.percent}%)`}
            role="img"
            aria-label={`${day.date}: ${day.percent}% complete`}
          />
        ))}
      </div>
      <div className="heatmap-labels">
        <span>12 weeks ago</span>
        <span className="heatmap-legend">Less <i className="heatmap-cell" /><i className="heatmap-cell level-1" /><i className="heatmap-cell level-2" /><i className="heatmap-cell level-3" /><i className="heatmap-cell level-4" /> More</span>
        <span>Today</span>
      </div>
      <div className="heatmap-summary"><strong>{consistency}%</strong><span>average daily consistency</span></div>
    </Panel>
  )
}
