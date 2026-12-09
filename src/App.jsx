import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase.js'
import Welcome    from './components/Welcome.jsx'
import Profile    from './components/Profile.jsx'
import Assessment from './components/Assessment.jsx'
import Results    from './components/Results.jsx'
import Navbar     from './components/Navbar.jsx'
import Auth       from './components/Auth.jsx'
import History    from './components/History.jsx'
import NewPassword from './components/NewPassword.jsx'

export default function App() {
  const [session,  setSession]  = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [step,     setStep]     = useState('welcome')
  const [fnIndex,  setFnIndex]  = useState(0)
  const [profile,  setProfile]  = useState({ orgName: '', sector: '', size: '' })
  const [answers,  setAnswers]  = useState({})
  const [fromHistory, setFromHistory] = useState(false)
  const [recovering, setRecovering] = useState(false)

  // Listen for auth state changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setAuthReady(true)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
    })

    return () => subscription.unsubscribe()
  }, [])

  const restart = () => {
    setStep('welcome')
    setFnIndex(0)
    setProfile({ orgName: '', sector: '', size: '' })
    setAnswers({})
    setFromHistory(false)
  }

  const startAssessment = () => {
    setFromHistory(false)
    setFnIndex(0)
    setStep('assess')
  }

  const assessNext = () => {
    if (fnIndex < 5) setFnIndex(i => i + 1)
    else setStep('results')
  }

  const assessBack = () => {
    if (fnIndex > 0) setFnIndex(i => i - 1)
    else setStep('profile')
  }

  // Load a saved assessment from History
  const loadSavedAssessment = (rec) => {
    setProfile({ orgName: rec.org_name, sector: rec.sector, size: rec.size })
    setAnswers(rec.answers)
    setFromHistory(true)
    setStep('results')
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    restart()
  }

  // Wait for Supabase to check existing session
  if (!authReady) return null

  // Opened a password reset link: ask for the new password first
  if (recovering) {
    return <NewPassword onDone={() => setRecovering(false)} />
  }

  // Not logged in — show auth screen
  if (!session) {
    return <Auth onAuth={setSession} />
  }

  return (
    <>
      <Navbar
        userEmail={session.user.email}
        onHistory={() => setStep('history')}
        onSignOut={handleSignOut}
      />

      {step === 'history' && (
        <History
          onBack={restart}
          onLoadAssessment={loadSavedAssessment}
        />
      )}

      {step === 'welcome'  && (
        <Welcome onStart={() => setStep('profile')} />
      )}

      {step === 'profile'  && (
        <Profile
          profile={profile}
          setProfile={setProfile}
          onNext={startAssessment}
          onBack={() => setStep('welcome')}
        />
      )}

      {step === 'assess'   && (
        <Assessment
          fnIndex={fnIndex}
          answers={answers}
          setAnswers={setAnswers}
          onNext={assessNext}
          onBack={assessBack}
        />
      )}

      {step === 'results'  && (
        <Results
          profile={profile}
          answers={answers}
          onRestart={restart}
          userId={session.user.id}
          alreadySaved={fromHistory}
        />
      )}
    </>
  )
}
