import { useMemo, useState } from 'react'
import { Award, CalendarCheck, Target } from 'lucide-react'
import ConsistencyTrendChart from '../components/charts/ConsistencyTrendChart.jsx'
import DailyTrendChart from '../components/charts/DailyTrendChart.jsx'
import TimeDistributionChart from '../components/charts/TimeDistributionChart.jsx'
import MonthlyProgressChart from '../components/charts/MonthlyProgressChart.jsx'
import Panel from '../components/shared/Panel.jsx'
import StatCard from '../components/shared/StatCard.jsx'
import { getDailyTrend, getPeriodReport, getTimeDistribution } from '../domain/analytics.js'
import { useHabits } from '../hooks/useHabits.js'
import { useToday } from '../hooks/useToday.js'

const periods = [
  { id: 'week', label: 'Weekly' },
  { id: 'month', label: 'Monthly' },
  { id: 'year', label: 'Yearly' },
]

function Ranking({ title, entries, weak = false }) {
  return (
    <Panel title={title} subtitle={weak ? 'Habits that could use a little attention' : 'Your most reliable routines'}>
      {entries.length ? (
        <div className="ranking-list">
          {entries.map(({ habit, percent }, index) => (
            <div className="ranking-row" key={habit.id}>
              <div className="ranking-rank">{String(index + 1).padStart(2, '0')}</div>
              <div className="ranking-main">
                <div className="ranking-title"><span>{habit.emoji} {habit.name}</span><strong>{percent}%</strong></div>
                <div className="progress-track"><div className={`progress-fill${weak ? ' weak' : ''}`} style={{ width: `${percent}%` }} /></div>
              </div>
            </div>
          ))}
        </div>
      ) : <div className="empty-state">No habit data in this period yet.</div>}
    </Panel>
  )
}

export default function AnalyticsPage() {
  const { habits, logs } = useHabits()
  const [period, setPeriod] = useState('month')
  const today = useToday()
  const report = useMemo(() => getPeriodReport(habits, logs, period, today), [habits, logs, period, today])
  const dailyTrend = useMemo(() => getDailyTrend(habits, logs, today), [habits, logs, today])
  const timeDistribution = useMemo(() => getTimeDistribution(habits), [habits])

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">Patterns that move you forward</div>
          <h1>Your analytics</h1>
          <p>Turn your everyday effort into a clearer picture of your progress.</p>
        </div>
        <div className="analytics-controls" role="group" aria-label="Analytics period">
          {periods.map((option) => <button type="button" key={option.id} className={period === option.id ? 'active' : ''} aria-pressed={period === option.id} onClick={() => setPeriod(option.id)}>{option.label}</button>)}
        </div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <StatCard label="Completion rate" value={`${report.completionRate}%`} footnote={`${period[0].toUpperCase()}${period.slice(1)} to date`} icon={Target} tone="purple" />
        <StatCard label="Habits completed" value={report.completed} footnote={`Of ${report.scheduled} scheduled check-ins`} icon={CalendarCheck} tone="green" />
        <StatCard label="Active habits" value={habits.length} footnote="Building momentum" icon={Award} tone="blue" />
      </div>

      <MonthlyProgressChart
        data={report.trend.map((item) => ({ day: item.label, percent: item.percent }))}
        title={`${periods.find((item) => item.id === period)?.label} performance`}
        subtitle={`Completion trend for this ${period}`}
      />
      <div style={{ height: 15 }} />
      <div className="overview-grid equal">
        <Ranking title="Best performing habits" entries={report.best} />
        <Ranking title="Habits to nurture" entries={report.weakest} weak />
      </div>
      <div className="overview-grid equal">
        <DailyTrendChart data={dailyTrend} />
        <TimeDistributionChart data={timeDistribution} />
      </div>
      <ConsistencyTrendChart data={dailyTrend} />
    </>
  )
}
