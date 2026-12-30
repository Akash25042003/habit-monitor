import { dateKey, fromDateKey, isScheduled, shiftDate, startOfWeek } from './dateUtils.js'

export function getLog(logs, habitId, date) {
  return logs.find((log) => log.habitId === habitId && log.date === dateKey(date))
}

export function getDayStats(habits, logs, date) {
  const scheduled = habits.filter((habit) => isScheduled(habit, date))
  const dayLogs = scheduled.map((habit) => getLog(logs, habit.id, date)).filter(Boolean)
  const completed = dayLogs.filter((log) => log.status === 'completed').length
  const missed = dayLogs.filter((log) => log.status === 'missed').length
  const skipped = dayLogs.filter((log) => log.status === 'skipped').length
  return {
    scheduled: scheduled.length,
    completed,
    missed,
    skipped,
    percent: scheduled.length ? Math.round((completed / scheduled.length) * 100) : 0,
    status: !dayLogs.length ? null : missed ? 'missed' : completed ? 'completed' : 'skipped',
  }
}

export function getHabitStreak(habit, logs, today = new Date()) {
  let streak = 0
  let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const currentLog = getLog(logs, habit.id, cursor)
  if (currentLog && currentLog.status !== 'completed') return 0
  if (!currentLog) cursor = shiftDate(cursor, -1)
  for (let count = 0; count < 400; count += 1) {
    if (!isScheduled(habit, cursor)) {
      cursor = shiftDate(cursor, -1)
      continue
    }
    const log = getLog(logs, habit.id, cursor)
    if (!log || log.status !== 'completed') break
    streak += 1
    cursor = shiftDate(cursor, -1)
  }
  return streak
}

export function getDashboardMetrics(habits, logs, today = new Date()) {
  const currentWeekStart = startOfWeek(today)
  let weekScheduled = 0
  let weekCompleted = 0
  for (let index = 0; index < 7; index += 1) {
    const date = shiftDate(currentWeekStart, index)
    if (date > today) continue
    const stats = getDayStats(habits, logs, date)
    weekScheduled += stats.scheduled
    weekCompleted += stats.completed
  }

  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const monthScheduled = habits.reduce((total, habit) => {
    let count = 0
    for (let day = new Date(monthStart); day <= today; day = shiftDate(day, 1)) {
      if (isScheduled(habit, day)) count += 1
    }
    return total + count
  }, 0)
  const monthCompleted = logs.filter((log) => {
    const date = fromDateKey(log.date)
    return date >= monthStart && date <= today && log.status === 'completed'
  }).length
  let longestStreak = 0
  const earliest = shiftDate(today, -179)
  habits.forEach((habit) => {
    let runningStreak = 0
    for (let date = new Date(earliest); date <= today; date = shiftDate(date, 1)) {
      if (!isScheduled(habit, date)) continue
      const log = getLog(logs, habit.id, date)
      if (log?.status === 'completed') {
        runningStreak += 1
        longestStreak = Math.max(longestStreak, runningStreak)
      } else {
        runningStreak = 0
      }
    }
  })

  const currentStreak = habits.reduce((maximum, habit) => Math.max(maximum, getHabitStreak(habit, logs, today)), 0)

  return {
    totalHabits: habits.length,
    completionRate: monthScheduled ? Math.round((monthCompleted / monthScheduled) * 100) : 0,
    currentStreak,
    longestStreak,
    weeklyConsistency: weekScheduled ? Math.round((weekCompleted / weekScheduled) * 100) : 0,
    monthlyPerformance: monthScheduled ? Math.round((monthCompleted / monthScheduled) * 100) : 0,
    weekCompleted,
    weekScheduled,
  }
}

export function getWeeklyCompletion(habits, logs, today = new Date()) {
  const start = startOfWeek(today)
  return Array.from({ length: 7 }, (_, index) => {
    const date = shiftDate(start, index)
    const stats = getDayStats(habits, logs, date)
    return {
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      completed: stats.completed,
      scheduled: stats.scheduled,
      percent: stats.percent,
      date: dateKey(date),
    }
  })
}

export function getMonthlyProgress(habits, logs, today = new Date()) {
  const days = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), index + 1)
    const stats = getDayStats(habits, logs, date)
    return {
      day: index + 1,
      percent: date > today ? null : stats.percent,
      completed: stats.completed,
      scheduled: stats.scheduled,
    }
  })
}

export function getCategoryDistribution(habits) {
  const counts = habits.reduce((result, habit) => {
    result[habit.category] = (result[habit.category] || 0) + 1
    return result
  }, {})
  const colors = ['#9b8cff', '#67a9ff', '#56d6a0', '#ffae68', '#e889c6', '#61c8ca']
  return Object.entries(counts).map(([name, value], index) => ({ name, value, color: colors[index % colors.length] }))
}

export function getDailyTrend(habits, logs, today = new Date(), days = 14) {
  return Array.from({ length: days }, (_, index) => {
    const date = shiftDate(today, index - days + 1)
    const stats = getDayStats(habits, logs, date)
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      completed: stats.completed,
      missed: stats.missed,
      skipped: stats.skipped,
      percent: stats.percent,
    }
  })
}

export function getHeatmapData(habits, logs, today = new Date(), days = 84) {
  return Array.from({ length: days }, (_, index) => {
    const date = shiftDate(today, index - days + 1)
    const stats = getDayStats(habits, logs, date)
    return {
      date: dateKey(date),
      percent: stats.percent,
      completed: stats.completed,
      scheduled: stats.scheduled,
      level: stats.percent === 0 ? 0 : Math.min(4, Math.ceil(stats.percent / 25)),
    }
  })
}

export function getTimeDistribution(habits) {
  const totals = habits.reduce((result, habit) => {
    result[habit.category] = (result[habit.category] || 0) + habit.duration * habit.scheduleDays.length
    return result
  }, {})
  return Object.entries(totals).map(([name, minutes]) => ({ name, minutes }))
}

export function getPeriodReport(habits, logs, period = 'month', today = new Date()) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (period === 'week') start.setDate(start.getDate() - 6)
  if (period === 'month') start.setDate(1)
  if (period === 'year') start.setMonth(0, 1)

  const reportLogs = logs.filter((log) => {
    const date = fromDateKey(log.date)
    return date >= start && date <= today
  })
  let scheduled = 0
  for (let day = new Date(start); day <= today; day = shiftDate(day, 1)) {
    scheduled += habits.filter((habit) => isScheduled(habit, day)).length
  }
  const completed = reportLogs.filter((log) => log.status === 'completed').length
  const byHabit = habits.map((habit) => {
    const habitLogs = reportLogs.filter((log) => log.habitId === habit.id)
    const done = habitLogs.filter((log) => log.status === 'completed').length
    return {
      habit,
      completed: done,
      scheduled: habitLogs.length,
      percent: habitLogs.length ? Math.round((done / habitLogs.length) * 100) : 0,
    }
  })
  const days = period === 'week' ? 7 : period === 'year' ? 12 : new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const trend = Array.from({ length: days }, (_, index) => {
    let date
    if (period === 'year') date = new Date(today.getFullYear(), index, 1)
    else if (period === 'week') date = shiftDate(start, index)
    else date = new Date(today.getFullYear(), today.getMonth(), index + 1)
    const label = period === 'year'
      ? date.toLocaleDateString('en-US', { month: 'short' })
      : period === 'week'
        ? date.toLocaleDateString('en-US', { weekday: 'short' })
        : date.getDate()
    if (date > today) return { label, percent: null }
    if (period === 'year') {
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
      const monthEnd = date.getMonth() === today.getMonth()
        ? today
        : new Date(date.getFullYear(), date.getMonth() + 1, 0)
      let monthScheduled = 0
      for (let day = new Date(monthStart); day <= monthEnd; day = shiftDate(day, 1)) {
        monthScheduled += habits.filter((habit) => isScheduled(habit, day)).length
      }
      const monthCompleted = reportLogs.filter((log) => {
        const logDate = fromDateKey(log.date)
        return log.status === 'completed' && logDate >= monthStart && logDate <= monthEnd
      }).length
      return { label, percent: monthScheduled ? Math.round((monthCompleted / monthScheduled) * 100) : 0 }
    }
    const stats = getDayStats(habits, logs, date)
    return { label, percent: stats.percent }
  })
  return {
    completionRate: scheduled ? Math.round((completed / scheduled) * 100) : 0,
    completed,
    scheduled,
    best: [...byHabit].sort((a, b) => b.percent - a.percent).slice(0, 4),
    weakest: [...byHabit].sort((a, b) => a.percent - b.percent).slice(0, 4),
    trend,
  }
}
