import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/Auth'
import { api, useAction } from '../services/api'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'

export default function Auth({ signup }) {
  const { signIn, user, manager } = useAuth()

  const { state } = useLocation()
  const [error, setError] = useState('')
  const { busy, run } = useAction()

  if (user) {
    const destination = manager ? '/manage' : state?.from || '/'
    return <Navigate to={destination} replace state={{ back: state?.back }} />
  }

  function submit(e) {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.currentTarget))
    setError('')
    run(async () => {
      const { data } = await api.post(signup ? '/auth/register' : '/auth/login', body)
      signIn(data)
    }, setError)
  }

  return (
    <section className="page mx-auto max-w-md">
      <div className="rounded-2xl border bg-white p-6 sm:p-8">
        <h1>{signup ? 'Student sign up' : 'Sign in'}</h1>
        {state?.eventTitle && (
          <p className="mt-2 text-sm text-secondary">Continue to {state.eventTitle} to register.</p>
        )}
        <form key={String(signup)} className="mt-6 grid gap-4" onSubmit={submit}>
          {signup && (
            <label>
              Full name
              <Input name="name" autoComplete="name" maxLength={80} required />
            </label>
          )}
          <label>
            Email address
            <Input type="email" name="email" autoComplete="email" maxLength={254} required />
          </label>
          <label>
            Password
            <Input
              name="password"
              type="password"
              minLength={signup ? 8 : 1}
              autoComplete={signup ? 'new-password' : 'current-password'}
              required
            />
            {signup && (
              <span className="text-xs font-normal text-secondary">Use at least 8 characters.</span>
            )}
          </label>
          {error && <p role="alert">{error}</p>}
          <Button disabled={busy}>
            {busy ? 'Please wait…' : signup ? 'Create student account' : 'Sign in'}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm">
          {signup ? 'Already registered? ' : 'New student? '}
          <Link
            to={signup ? '/login' : '/register'}
            state={state}
            className="font-semibold text-primary underline"
          >
            {signup ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </div>
    </section>
  )
}
