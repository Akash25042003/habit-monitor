import { useMemo } from 'react'
import { dateKey, fromDateKey } from '../domain/dateUtils.js'

export function useToday() {
  const todayKey = dateKey(new Date())
  return useMemo(() => fromDateKey(todayKey), [todayKey])
}
