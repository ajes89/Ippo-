'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { authClient } from '@/lib/auth-client'

export function AccountPanel() {
  const { data: session, isPending } = authClient.useSession()
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (isPending) return
    const user = session?.user ?? null
    ;(window as Window & { __ippoUser?: unknown }).__ippoUser = user
    window.dispatchEvent(new CustomEvent('learner-auth-change', { detail: { user } }))
  }, [isPending, session])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')

    try {
      const result =
        mode === 'sign-up'
          ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
          : await authClient.signIn.email({ email: email.trim(), password })

      if (result.error) {
        setMessage('We could not complete that request. Check your details and try again.')
        return
      }

      setPassword('')
      setOpen(false)
    } catch {
      setMessage('We could not complete that request. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    setBusy(true)
    setMessage('')
    try {
      await authClient.signOut()
      setOpen(false)
    } catch {
      setMessage('We could not sign you out. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="account-wrap">
      <button className="account-trigger" type="button" onClick={() => setOpen(true)}>
        {isPending ? 'Account' : session?.user ? session.user.name || session.user.email : 'Sign in'}
      </button>
      <dialog
        ref={dialogRef}
        className="account-dialog"
        aria-labelledby="account-title"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) setOpen(false)
        }}
      >
        <div className="account-heading">
          <div>
            <p className="eyebrow">YOUR LEARNING, SAVED</p>
            <h2 id="account-title">{session?.user ? 'Your account' : mode === 'sign-up' ? 'Create an account' : 'Welcome back'}</h2>
            <p className="sub">
              {session?.user
                ? 'Your anime shelf, learning progress, and private cloud videos stay linked to your account.'
                : 'Sync your anime shelf and vocabulary progress, and privately store videos across devices.'}
            </p>
          </div>
          <button className="icon-button" type="button" aria-label="Close account dialog" onClick={() => setOpen(false)}>
            ×
          </button>
        </div>

        {session?.user ? (
          <div className="account-signed-in">
            <div className="account-avatar" aria-hidden="true">
              {(session.user.name || session.user.email).slice(0, 1).toUpperCase()}
            </div>
            <div className="account-identity">
              <strong>{session.user.name || 'Learner'}</strong>
              <span>{session.user.email}</span>
            </div>
            <button type="button" onClick={() => void signOut()} disabled={busy}>
              {busy ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        ) : (
          <form className="account-form" onSubmit={submit}>
            {mode === 'sign-up' && (
              <label>
                Name
                <input
                  autoComplete="name"
                  maxLength={80}
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
            )}
            <label>
              Email
              <input
                autoComplete="email"
                type="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label>
              Password
              <input
                autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
                type="password"
                minLength={8}
                maxLength={128}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {message && <p className="account-message" role="alert">{message}</p>}
            <button className="pri account-submit" type="submit" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'sign-up' ? 'Create account' : 'Sign in'}
            </button>
            <p className="account-switch">
              {mode === 'sign-up' ? 'Already have an account?' : 'New to Ippo?'}{' '}
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setMode(mode === 'sign-up' ? 'sign-in' : 'sign-up')
                  setMessage('')
                }}
              >
                {mode === 'sign-up' ? 'Sign in' : 'Create an account'}
              </button>
            </p>
          </form>
        )}
      </dialog>
    </div>
  )
}
