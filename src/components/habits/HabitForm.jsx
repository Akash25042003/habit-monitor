import { useState } from 'react'
import { X } from 'lucide-react'

const weekdays = [
  { label: 'Su', value: 0 }, { label: 'Mo', value: 1 }, { label: 'Tu', value: 2 },
  { label: 'We', value: 3 }, { label: 'Th', value: 4 }, { label: 'Fr', value: 5 }, { label: 'Sa', value: 6 },
]
const emojis = ['💧', '📚', '🧘', '🏃', '✍️', '🗓️', '🥗', '🎨', '🌱', '💤', '🎯', '🎸']
const categories = ['Health', 'Learning', 'Mindfulness', 'Fitness', 'Productivity', 'Creativity', 'Other']

export default function HabitForm({ initialHabit, onClose, onSubmit }) {
  const [name, setName] = useState(initialHabit?.name || '')
  const [category, setCategory] = useState(initialHabit?.category || 'Health')
  const [emoji, setEmoji] = useState(initialHabit?.emoji || '💧')
  const [duration, setDuration] = useState(initialHabit?.duration || 10)
  const [scheduleType, setScheduleType] = useState(initialHabit?.scheduleType || 'daily')
  const [scheduleDays, setScheduleDays] = useState(initialHabit?.scheduleDays || [0, 1, 2, 3, 4, 5, 6])
  const [error, setError] = useState('')

  function toggleDay(day) {
    setScheduleDays((current) => current.includes(day) ? current.filter((value) => value !== day) : [...current, day].sort())
  }

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Give your habit a name to continue.')
      return
    }
    const days = scheduleType === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : scheduleDays
    if (!days.length) {
      setError('Choose at least one day for this schedule.')
      return
    }
    onSubmit({
      ...initialHabit,
      name: trimmedName,
      category,
      emoji,
      duration: Math.max(1, Number(duration) || 1),
      scheduleType,
      scheduleDays: days,
      color: initialHabit?.color || '#9b8cff',
    })
  }

  return (
    <div className="habit-form-overlay" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <form className="habit-form" onSubmit={handleSubmit} aria-labelledby="habit-form-title">
        <div className="form-header">
          <div>
            <h2 id="habit-form-title">{initialHabit ? 'Edit habit' : 'Create a habit'}</h2>
            <p>Small steps, repeated consistently, make a difference.</p>
          </div>
          <button className="form-close" type="button" aria-label="Close form" onClick={onClose}><X /></button>
        </div>

        <div className="form-field">
          <label htmlFor="habit-name">Habit name</label>
          <input id="habit-name" autoFocus maxLength={70} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Take a 20-minute walk" />
        </div>

        <div className="form-field">
          <span className="form-label">Choose an icon</span>
          <div className="emoji-picker" role="group" aria-label="Choose habit icon">
            {emojis.map((value) => (
              <button key={value} type="button" className={`emoji-choice${emoji === value ? ' selected' : ''}`} aria-label={`Use ${value}`} aria-pressed={emoji === value} onClick={() => setEmoji(value)}>{value}</button>
            ))}
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="habit-category">Category</label>
            <select id="habit-category" value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((value) => <option key={value}>{value}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="habit-duration">Minutes per session</label>
            <input id="habit-duration" type="number" min="1" max="600" value={duration} onChange={(event) => setDuration(event.target.value)} />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="habit-schedule">Schedule</label>
          <select id="habit-schedule" value={scheduleType} onChange={(event) => {
            const nextType = event.target.value
            setScheduleType(nextType)
            if (nextType === 'weekly' && scheduleDays.length === 7) setScheduleDays([1, 2, 3, 4, 5])
          }}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="custom">Custom days</option>
          </select>
        </div>

        {scheduleType !== 'daily' && (
          <div className="form-field">
            <span className="form-label">Repeat on</span>
            <div className="weekday-picker" role="group" aria-label="Select schedule days">
              {weekdays.map((day) => (
                <button
                  key={day.value}
                  type="button"
                  className={`weekday-choice${scheduleDays.includes(day.value) ? ' selected' : ''}`}
                  aria-pressed={scheduleDays.includes(day.value)}
                  onClick={() => toggleDay(day.value)}
                >{day.label}</button>
              ))}
            </div>
          </div>
        )}

        {error && <div role="alert" style={{ color: 'var(--red)', fontSize: 10 }}>{error}</div>}
        <div className="form-actions">
          <button className="button-secondary" type="button" onClick={onClose}>Cancel</button>
          <button className="button-primary" type="submit">{initialHabit ? 'Save changes' : 'Create habit'}</button>
        </div>
      </form>
    </div>
  )
}
