import { createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext.js'
import { firebaseAuth } from '../services/firebase.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => onAuthStateChanged(
    firebaseAuth,
    (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    },
    (error) => {
      console.error('Firebase authentication state listener failed.', error)
      setLoading(false)
    },
  ), [])

  const signUp = useCallback(async (name, email, password) => {
    const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password)
    await updateProfile(credential.user, { displayName: name })
    setUser(credential.user)
  }, [])

  const signIn = useCallback(async (email, password) => {
    await signInWithEmailAndPassword(firebaseAuth, email, password)
  }, [])

  const sendResetEmail = useCallback(async (email) => {
    await sendPasswordResetEmail(firebaseAuth, email)
  }, [])

  const logOut = useCallback(async () => {
    await signOut(firebaseAuth)
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    signUp,
    signIn,
    sendResetEmail,
    logOut,
  }), [user, loading, signUp, signIn, sendResetEmail, logOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
