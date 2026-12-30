import { useMemo } from 'react'
import { ArrowRight, Check, Flame, ListChecks, Sparkles, Target, Trophy, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import CategoryDonutChart from '../components/charts/CategoryDonutChart.jsx'
import ConsistencyHeatmap from '../components/charts/ConsistencyHeatmap.jsx'
import MonthlyProgressChart from '../components/charts/MonthlyProgressChart.jsx'
import WeeklyCompletionChart from '../components/charts/WeeklyCompletionChart.jsx'
import HabitStatusButton from '../components/shared/HabitStatusButton.jsx'
import Panel from '../components/shared/Panel.jsx'
import StatCard from '../components/shared/StatCard.jsx'
import { getCategoryDistribution, getDashboardMetrics, getDayStats, getHeatmapData, getMonthlyProgress, getWeeklyCompletion } from '../domain/analytics.js'
import { useHabits } from '../hooks/useHabits.js'
import { useAuth } from '../hooks/useAuth.js'
import { useToday } from '../hooks/useToday.js'

export default function OverviewPage() {
  const { habits, logs, setStatus } = useHabits()
  const { user } = useAuth()
  const today = useToday()
  const firstName = user?.displayName?.trim().split(/\s+/)[0] || user?.email?.split('@')[0] || 'there'
  const metrics = useMemo(() => getDashboardMetrics(habits, logs, today), [habits, logs, today])
  const weekly = useMemo(() => getWeeklyCompletion(habits, logs, today), [habits, logs, today])
  const monthly = useMemo(() => getMonthlyProgress(habits, logs, today), [habits, logs, today])
  const categories = useMemo(() => getCategoryDistribution(habits), [habits])
  const heatmap = useMemo(() => getHeatmapData(habits, logs, today), [habits, logs, today])
  const todayStats = getDayStats(habits, logs, today)
  const todaysHabits = habits.filter((habit) => habit.scheduleDays.includes(today.getDay()))

  const cards = [
    { label: 'Total habits', value: metrics.totalHabits, footnote: 'Active routines', icon: ListChecks, tone: 'purple' },
    { label: 'Completion rate', value: `${metrics.completionRate}%`, footnote: 'This month', icon: Target, tone: 'blue' },
    { label: 'Current streak', value: `${metrics.currentStreak} days`, footnote: 'Keep it going', icon: Flame, tone: 'orange' },
    { label: 'Longest streak', value: `${metrics.longestStreak} days`, footnote: 'Personal best', icon: Trophy, tone: 'green' },
    { label: 'Weekly consistency', value: `${metrics.weeklyConsistency}%`, footnote: `${metrics.weekCompleted}/${metrics.weekScheduled} completed`, icon: TrendingUp, tone: 'green' },
    { label: 'Monthly performance', value: `${metrics.monthlyPerformance}%`, footnote: 'Month to date', icon: Sparkles, tone: 'purple' },
  ]

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
          <h1>Good morning, {firstName} <span aria-hidden="true">✦</span></h1>
          <p>You’ve completed {todayStats.completed} of {todayStats.scheduled} habits today. Every small win counts.</p>
        </div>
        <Link to="/habits" className="button-primary"><Check /> Check in today</Link>
      </div>

      <div className="stats-grid">
        {cards.map((card) => <StatCard key={card.label} {...card} positive />)}
      </div>

      <div className="overview-grid">
        <WeeklyCompletionChart data={weekly} />
        <CategoryDonutChart data={categories} />
      </div>
      <div className="overview-grid">
        <MonthlyProgressChart data={monthly} />
        <Panel
          title="Today's habits"
          subtitle={`${todayStats.completed} of ${todayStats.scheduled} completed`}
          action={<Link className="panel-action" to="/habits">View all <ArrowRight /></Link>}
        >
          <div className="habit-today-list">
            {todaysHabits.slice(0, 5).map((habit) => (
              <div className="habit-today-row" key={habit.id}>
                <div className="habit-emoji">{habit.emoji}</div>
                <div className="habit-info">
                  <div className="habit-name">{habit.name}</div>
                  <div className="habit-meta"><span className="category-pill">{habit.category}</span><span>{habit.duration} min</span></div>
                </div>
                <HabitStatusButton habit={habit} logs={logs} date={today} onStatusChange={setStatus} />
              </div>
            ))}
            {!todaysHabits.length && <div className="empty-state"><div><strong>A clear slate</strong>No habits scheduled for today. Enjoy the space.</div></div>}
          </div>
        </Panel>
      </div>
      <ConsistencyHeatmap data={heatmap} />
    </>
  )
}
