import { useContext } from 'react'
import { HabitContext } from './HabitContext.js'

export function useHabits() {
  const context = useContext(HabitContext)
  if (!context) throw new Error('useHabits must be used inside HabitProvider.')
  return context
}
