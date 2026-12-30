import { dateKey, shiftDate } from '../domain/dateUtils.js'

export const habitSeeds = [
  { id: 'water', name: 'Drink 8 glasses of water', category: 'Health', emoji: '💧', color: '#67a9ff', scheduleType: 'daily', scheduleDays: [0, 1, 2, 3, 4, 5, 6], duration: 5 },
  { id: 'reading', name: 'Read for 20 minutes', category: 'Learning', emoji: '📚', color: '#9b8cff', scheduleType: 'daily', scheduleDays: [0, 1, 2, 3, 4, 5, 6], duration: 20 },
  { id: 'meditation', name: 'Morning meditation', category: 'Mindfulness', emoji: '🧘', color: '#56d6a0', scheduleType: 'weekly', scheduleDays: [1, 2, 3, 4, 5], duration: 10 },
  { id: 'workout', name: 'Move your body', category: 'Fitness', emoji: '🏃', color: '#ffae68', scheduleType: 'custom', scheduleDays: [1, 3, 5, 6], duration: 35 },
  { id: 'journal', name: 'Write in your journal', category: 'Mindfulness', emoji: '✍️', color: '#e889c6', scheduleType: 'daily', scheduleDays: [0, 1, 2, 3, 4, 5, 6], duration: 10 },
  { id: 'plan', name: 'Plan tomorrow', category: 'Productivity', emoji: '🗓️', color: '#61c8ca', scheduleType: 'daily', scheduleDays: [0, 1, 2, 3, 4, 5, 6], duration: 8 },
]

export function createSampleState(now = new Date()) {
  const habits = habitSeeds.map((habit) => ({ ...habit, createdAt: dateKey(shiftDate(now, -150)) }))
  const logs = []
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  for (let offset = 179; offset >= 0; offset -= 1) {
    const day = shiftDate(today, -offset)
    habits.forEach((habit, habitIndex) => {
      if (dateKey(day) < habit.createdAt) return
      if (!habit.scheduleDays.includes(day.getDay())) return
      const seed = (day.getDate() * 3 + day.getMonth() * 7 + habitIndex * 11 + offset) % 20
      const status = seed < 14 ? 'completed' : seed < 17 ? 'missed' : 'skipped'
      logs.push({ habitId: habit.id, date: dateKey(day), status })
    })
  }
  return { habits, logs }
}
