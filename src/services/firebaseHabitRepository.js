import { onValue, ref, runTransaction } from 'firebase/database'
import { createSampleState } from '../data/sampleData.js'
import { firebaseDatabase } from './firebase.js'

function habitDataRef(uid) {
  return ref(firebaseDatabase, `users/${uid}/habitData`)
}

function validateState(state) {
  if (!state || !Array.isArray(state.habits) || !Array.isArray(state.logs)) {
    throw new Error('Habit data in Firebase has an invalid structure.')
  }
  return state
}

export const firebaseHabitRepository = {
  subscribeConnection(onChange, onError) {
    return onValue(ref(firebaseDatabase, '.info/connected'), (snapshot) => {
      onChange(snapshot.val() === true)
    }, onError)
  },
  subscribe(uid, onData, onError) {
    let initializing = false
    return onValue(habitDataRef(uid), (snapshot) => {
      if (snapshot.exists()) {
        try {
          onData(validateState(snapshot.val()))
        } catch (error) {
          onError(error)
        }
        return
      }
      if (initializing) return
      initializing = true
      runTransaction(habitDataRef(uid), (current) => current || createSampleState())
        .then((result) => {
          if (!result.committed) throw new Error('Unable to initialize your Firebase habit data.')
          onData(validateState(result.snapshot.val()))
        })
        .catch(onError)
    }, onError)
  },
  async update(uid, transform) {
    const result = await runTransaction(habitDataRef(uid), (current) => {
      const validCurrent = current ? validateState(current) : createSampleState()
      return transform(validCurrent)
    })
    if (!result.committed) throw new Error('Firebase cancelled the habit data update.')
    return validateState(result.snapshot.val())
  },
}
