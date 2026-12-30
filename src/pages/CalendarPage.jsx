import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import HabitStatusButton from '../components/shared/HabitStatusButton.jsx'
import Panel from '../components/shared/Panel.jsx'
import { getDayStats } from '../domain/analytics.js'
import { dateKey, formatMonth, isScheduled, shiftDate } from '../domain/dateUtils.js'
import { useHabits } from '../hooks/useHabits.js'
import { useToday } from '../hooks/useToday.js'

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function CalendarPage() {
  const { habits, logs, setStatus } = useHabits()
  const [month, setMonth] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const today = useToday()

  const calendarDates = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1)
    const start = shiftDate(first, -first.getDay())
    return Array.from({ length: 42 }, (_, index) => shiftDate(start, index))
  }, [month])

  const monthStats = useMemo(() => {
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    let scheduled = 0
    let completed = 0
    let missed = 0
    let skipped = 0
    for (let index = 1; index <= days; index += 1) {
      const date = new Date(month.getFullYear(), month.getMonth(), index)
      if (date > today) continue
      const stats = getDayStats(habits, logs, date)
      scheduled += stats.scheduled
      completed += stats.completed
      missed += stats.missed
      skipped += stats.skipped
    }
    return { scheduled, completed, missed, skipped, rate: scheduled ? Math.round((completed / scheduled) * 100) : 0 }
  }, [habits, logs, month, today])

  const selectedHabits = habits.filter((habit) => isScheduled(habit, selectedDate))
  const selectedStats = getDayStats(habits, logs, selectedDate)

  function changeMonth(amount) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1))
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">Your progress at a glance</div>
          <h1>Habit calendar</h1>
          <p>See how your routines show up day after day.</p>
        </div>
      </div>
      <Panel className="calendar-panel">
        <div className="calendar-header">
          <div className="calendar-month">{formatMonth(month)}</div>
          <div className="calendar-controls">
            <button type="button" aria-label="Previous month" onClick={() => changeMonth(-1)}><ChevronLeft /></button>
            <button type="button" aria-label="Next month" onClick={() => changeMonth(1)}><ChevronRight /></button>
          </div>
        </div>
        <div className="calendar-grid">
          {weekdays.map((day) => <div key={day} className="calendar-weekday">{day}</div>)}
          {calendarDates.map((date) => {
            const stats = getDayStats(habits, logs, date)
            const inMonth = date.getMonth() === month.getMonth()
            const isToday = dateKey(date) === dateKey(today)
            const isFuture = dateKey(date) > dateKey(today)
            const isSelected = dateKey(date) === dateKey(selectedDate)
            return (
              <button
                type="button"
                key={dateKey(date)}
                className={`calendar-day${inMonth ? '' : ' outside'}${isToday ? ' today' : ''}${stats.status ? ` status-${stats.status}` : ''}`}
                aria-pressed={isSelected}
                aria-label={`${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}${isFuture ? ', upcoming' : `, ${stats.percent}% complete`}`}
                onClick={() => setSelectedDate(date)}
                style={isSelected ? { borderColor: '#a496ff' } : undefined}
              >
                <span className="calendar-day-number">{date.getDate()}</span>
                {stats.scheduled > 0 && !isFuture && <><span className="calendar-day-status" /><span className="calendar-day-rate">{stats.percent}% done</span></>}
              </button>
            )
          })}
        </div>
        <div className="calendar-legend">
          <span><i className="done" />Completed</span>
          <span><i className="missed" />Missed</span>
          <span><i className="skipped" />Skipped</span>
          <span>No mark: no activity</span>
        </div>
      </Panel>

      <div className="calendar-summary">
        <div className="calendar-summary-card"><span>Monthly completion</span><strong>{monthStats.rate}%</strong></div>
        <div className="calendar-summary-card"><span>Completed check-ins</span><strong>{monthStats.completed}</strong></div>
        <div className="calendar-summary-card"><span>Scheduled check-ins</span><strong>{monthStats.scheduled}</strong></div>
      </div>

      <div className="calendar-detail">
        <h3>{selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} <span style={{ color: '#8c8995', fontWeight: 400 }}>· {selectedStats.percent}% complete</span></h3>
        <div className="calendar-detail-list">
          {selectedHabits.map((habit) => (
            <div className="habit-today-row" key={habit.id} style={{ minWidth: 210 }}>
              <div className="habit-emoji">{habit.emoji}</div>
              <div className="habit-info"><div className="habit-name">{habit.name}</div><div className="habit-meta"><span>{habit.category}</span></div></div>
              <HabitStatusButton habit={habit} logs={logs} date={selectedDate} onStatusChange={setStatus} disabled={dateKey(selectedDate) > dateKey(today)} />
            </div>
          ))}
          {!selectedHabits.length && <div className="empty-state"><div><strong>No habits scheduled</strong>Nothing is on the schedule for this day.</div></div>}
        </div>
      </div>
    </>
  )
}
