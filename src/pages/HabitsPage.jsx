import { useMemo, useState } from 'react'
import { Flame, Pencil, Plus, Trash2 } from 'lucide-react'
import HabitForm from '../components/habits/HabitForm.jsx'
import HabitStatusButton from '../components/shared/HabitStatusButton.jsx'
import { getHabitStreak } from '../domain/analytics.js'
import { useHabits } from '../hooks/useHabits.js'
import { useToday } from '../hooks/useToday.js'

export default function HabitsPage() {
  const { habits, logs, addHabit, updateHabit, deleteHabit, setStatus } = useHabits()
  const [filter, setFilter] = useState('All habits')
  const [editing, setEditing] = useState(undefined)
  const today = useToday()
  const filters = ['All habits', 'Today', ...new Set(habits.map((habit) => habit.category))]
  const filteredHabits = useMemo(() => habits.filter((habit) => {
    if (filter === 'Today') return habit.scheduleDays.includes(today.getDay())
    if (filter === 'All habits') return true
    return habit.category === filter
  }), [habits, filter, today])

  function saveHabit(habit) {
    if (habit.id) updateHabit(habit)
    else addHabit(habit)
    setEditing(undefined)
  }

  function removeHabit(habit) {
    if (window.confirm(`Delete "${habit.name}" and its history? This cannot be undone.`)) deleteHabit(habit.id)
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">Your routines</div>
          <h1>My habits</h1>
          <p>A little consistency goes a long way. You have {habits.length} active habits.</p>
        </div>
        <button type="button" className="button-primary" onClick={() => setEditing(null)}><Plus /> New habit</button>
      </div>
      <div className="filter-bar" role="group" aria-label="Filter habits">
        {filters.map((item) => (
          <button type="button" className={`filter-chip${filter === item ? ' active' : ''}`} key={item} onClick={() => setFilter(item)}>
            {item}{item === 'All habits' && <span className="filter-count">{habits.length}</span>}
          </button>
        ))}
      </div>
      <div className="habit-list">
        {filteredHabits.map((habit) => (
          <article className="habit-row" key={habit.id}>
            <div className="habit-row-main">
              <div className="habit-emoji">{habit.emoji}</div>
              <div className="habit-info">
                <div className="habit-name">{habit.name}</div>
                <div className="habit-meta">
                  <span className="category-pill">{habit.category}</span>
                  <span>{habit.scheduleType === 'daily' ? 'Every day' : `${habit.scheduleDays.length} days / week`}</span>
                  <span>·</span><span>{habit.duration} min</span>
                </div>
              </div>
            </div>
            <div className="habit-row-detail"><strong>{habit.scheduleDays.map((day) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day]).join(', ')}</strong>Schedule</div>
            <div className="habit-row-streak"><Flame />{getHabitStreak(habit, logs, today)} day streak</div>
            <HabitStatusButton habit={habit} logs={logs} date={today} onStatusChange={setStatus} />
            <div className="habit-row-actions">
              <button className="small-icon-button" type="button" aria-label={`Edit ${habit.name}`} onClick={() => setEditing(habit)}><Pencil /></button>
              <button className="small-icon-button danger" type="button" aria-label={`Delete ${habit.name}`} onClick={() => removeHabit(habit)}><Trash2 /></button>
            </div>
          </article>
        ))}
        {!filteredHabits.length && <div className="panel empty-state"><div><strong>No habits found</strong>Try another filter or create a new habit.</div></div>}
      </div>
      {editing !== undefined && <HabitForm initialHabit={editing || undefined} onClose={() => setEditing(undefined)} onSubmit={saveHabit} />}
    </>
  )
}
