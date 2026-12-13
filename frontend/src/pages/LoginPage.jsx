import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { apiErrorMessage } from '../services/api.js'

const schema = z.object({ email: z.string().email('Enter a valid email address'), password: z.string().min(1, 'Enter your password') })
const adminLogin = {
  email: 'vybeAdmin@gmail.com',
  password: 'vybeAdmin12345678@',
}
const demoCustomer = {
  email: 'customer@vybe.demo',
  password: 'CustomerDemo123!',
}

function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [quickLogin, setQuickLogin] = useState('')
  const [searchParams] = useSearchParams()
  const returnTo = searchParams.get('returnTo')
  const destination = returnTo?.startsWith('/') && !returnTo.startsWith('//') ? returnTo : user?.role === 'ADMIN' ? '/admin' : '/events'
  const { register, handleSubmit, setError, clearErrors, setValue, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })

  if (user) return <Navigate to={destination} replace />

  async function submit(values) {
    try {
      const signedInUser = await login(values)
      navigate(returnTo?.startsWith('/') && !returnTo.startsWith('//') ? returnTo : signedInUser.role === 'ADMIN' ? '/admin' : '/events', { replace: true })
    } catch (error) {
      setError('root', { message: apiErrorMessage(error, 'We couldn’t log you in.') })
    }
  }

  function fillCredentials(credentials) {
    setValue('email', credentials.email, { shouldValidate: true })
    setValue('password', credentials.password, { shouldValidate: true })
  }

  async function fillAndSubmit(credentials, accountType) {
    fillCredentials(credentials)
    clearErrors('root')
    setQuickLogin(accountType)
    try {
      await submit(credentials)
    } finally {
      setQuickLogin('')
    }
  }

  return (
    <main className="auth-page"><div className="auth-card"><div className="eyebrow section-eyebrow">WELCOME BACK</div><h1>Good to see <em>you.</em></h1><p>Log in and get back to making plans.</p>
      <form className="form-stack" onSubmit={handleSubmit(submit)} noValidate>
        <label>Email address<input type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} />{errors.email && <small className="field-error">{errors.email.message}</small>}</label>
        <label>Password<input type="password" autoComplete="current-password" {...register('password')} aria-invalid={Boolean(errors.password)} />{errors.password && <small className="field-error">{errors.password.message}</small>}</label>
        {errors.root && <p className="form-error" role="alert">{errors.root.message}</p>}
        <button className="button button-dark full-button" disabled={isSubmitting || Boolean(quickLogin)}>{isSubmitting ? 'Logging in…' : 'Log in'}</button>
      </form>
      <section className="demo-access" aria-label="Admin login details">
        <div className="demo-access-heading"><span className="eyebrow section-eyebrow">ADMIN ACCESS</span><span>Administrator sign in</span></div>
        <button className="demo-account demo-account-fill" type="button" onClick={() => fillAndSubmit(adminLogin, 'admin')} disabled={Boolean(quickLogin) || isSubmitting}>
          <span className="demo-account-role">Administrator</span>
          <span className="demo-account-credentials">Sign in to manage events and bookings.</span>
          <span className="demo-account-action">{quickLogin === 'admin' ? 'Logging in…' : 'Fill & log in'}</span>
        </button>
      </section>
      <section className="demo-access" aria-label="Customer demo login">
        <div className="demo-access-heading"><span className="eyebrow section-eyebrow">CUSTOMER DEMO</span><span>Demo login</span></div>
        <button className="demo-account demo-account-fill" type="button" onClick={() => fillAndSubmit(demoCustomer, 'customer')} disabled={Boolean(quickLogin) || isSubmitting}>
          <span className="demo-account-role">Customer</span>
          <span className="demo-account-credentials">Sign in to explore events and bookings.</span>
          <span className="demo-account-action">{quickLogin === 'customer' ? 'Logging in…' : 'Fill & log in'}</span>
        </button>
      </section>
      <div className="auth-switch">New to VYBE? <Link to="/register">Create an account <span>→</span></Link></div>
    </div></main>
  )
}

export default LoginPage
