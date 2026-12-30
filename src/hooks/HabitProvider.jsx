import { useCallback, useEffect, useMemo, useState } from 'react'
import { dateKey } from '../domain/dateUtils.js'
import { firebaseHabitRepository } from '../services/firebaseHabitRepository.js'
import { useAuth } from './useAuth.js'
import { HabitContext } from './HabitContext.js'

const emptyState = { habits: [], logs: [] }

export function HabitProvider({ children }) {
  const { user, loading: authLoading } = useAuth()
  const [state, setState] = useState({ uid: null, data: emptyState })
  const [errorState, setErrorState] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (authLoading || !user) return undefined
    const unsubscribeData = firebaseHabitRepository.subscribe(
      user.uid,
      (nextState) => {
        setState({ uid: user.uid, data: nextState })
        setErrorState(null)
      },
      (subscriptionError) => {
        console.error('Unable to load habit data from Firebase.', subscriptionError)
        setState({ uid: user.uid, data: emptyState })
        setErrorState({
          uid: user.uid,
          message: 'Your habit data could not be loaded. Check your connection and Firebase database rules.',
        })
      },
    )
    const unsubscribeConnection = firebaseHabitRepository.subscribeConnection(
      setConnected,
      (connectionError) => console.error('Unable to observe Firebase connection status.', connectionError),
    )
    return () => {
      unsubscribeData()
      unsubscribeConnection()
    }
  }, [user, authLoading])

  const mutate = useCallback(async (transform) => {
    if (!user) throw new Error('You must be signed in to update habits.')
    setErrorState(null)
    try {
      await firebaseHabitRepository.update(user.uid, transform)
    } catch (mutationError) {
      console.error('Unable to save habit data to Firebase.', mutationError)
      setErrorState({
        uid: user.uid,
        message: 'Your change could not be saved. Check your connection and Firebase database rules, then try again.',
      })
      return false
    }
  }, [user])

  const addHabit = useCallback((habit) => mutate((current) => ({
    ...current,
    habits: [...current.habits, { ...habit, id: crypto.randomUUID(), createdAt: dateKey(new Date()) }],
  })), [mutate])

  const updateHabit = useCallback((updatedHabit) => mutate((current) => ({
    ...current,
    habits: current.habits.map((habit) => habit.id === updatedHabit.id ? updatedHabit : habit),
  })), [mutate])

  const deleteHabit = useCallback((habitId) => mutate((current) => ({
    habits: current.habits.filter((habit) => habit.id !== habitId),
    logs: current.logs.filter((log) => log.habitId !== habitId),
  })), [mutate])

  const setStatus = useCallback((habitId, date, status) => {
    const key = dateKey(date)
    return mutate((current) => {
      const existing = current.logs.find((log) => log.habitId === habitId && log.date === key)
      const logs = existing
        ? current.logs.map((log) => log.habitId === habitId && log.date === key ? { ...log, status } : log)
        : [...current.logs, { habitId, date: key, status }]
      return { ...current, logs }
    })
  }, [mutate])

  const isCurrentUserData = Boolean(user && state.uid === user.uid)
  const data = isCurrentUserData ? state.data : emptyState
  const loading = authLoading || Boolean(user && !isCurrentUserData)
  const error = errorState?.uid === user?.uid ? errorState.message : ''
  const syncStatus = error ? 'error' : loading || !connected ? 'connecting' : 'live'
  const clearError = useCallback(() => setErrorState(null), [])

  const value = useMemo(() => ({
    habits: data.habits,
    logs: data.logs,
    loading,
    error,
    syncStatus,
    clearError,
    addHabit,
    updateHabit,
    deleteHabit,
    setStatus,
  }), [data, loading, error, syncStatus, clearError, addHabit, updateHabit, deleteHabit, setStatus])

  return <HabitContext.Provider value={value}>{children}</HabitContext.Provider>
}
