import { Check, Minus, X } from 'lucide-react'
import { getLog } from '../../domain/analytics.js'

export default function HabitStatusButton({ habit, logs, date, onStatusChange, disabled = false }) {
  const status = getLog(logs, habit.id, date)?.status
  const Icon = status === 'completed' ? Check : status === 'missed' ? X : status === 'skipped' ? Minus : Check
  const next = status === 'completed' ? 'missed' : status === 'missed' ? 'skipped' : 'completed'
  return (
    <button
      type="button"
      disabled={disabled}
      className={`status-button${status ? ` ${status === 'completed' ? 'complete' : status}` : ''}`}
      aria-label={`${habit.name}: ${status || 'not marked'}. Click to mark ${next}.`}
      title={`Mark ${next}`}
      onClick={() => onStatusChange(habit.id, date, next)}
    >
      <Icon />
    </button>
  )
}
