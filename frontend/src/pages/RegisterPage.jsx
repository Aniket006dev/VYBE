import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { apiErrorMessage } from '../services/api.js'

const passwordRule = z.string().min(10, 'Use at least 10 characters').max(72, 'Password is too long').regex(/[a-z]/, 'Add a lowercase letter').regex(/[A-Z]/, 'Add an uppercase letter').regex(/[0-9]/, 'Add a number')
const schema = z.object({
  fullName: z.string().trim().min(2, 'Enter your name').max(100),
  email: z.string().trim().email('Enter a valid email address'),
  password: passwordRule,
  confirmPassword: z.string(),
}).refine((value) => value.password === value.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' })

function RegisterPage() {
  const { user, register: createAccount } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })

  if (user) return <Navigate to="/events" replace />

  async function submit(values) {
    try {
      await createAccount(values)
      navigate('/events', { replace: true })
    } catch (error) {
      setError('root', { message: apiErrorMessage(error, 'We couldn’t create your account.') })
    }
  }

  return (
    <main className="auth-page"><div className="auth-card"><div className="eyebrow section-eyebrow">COME ON IN</div><h1>Make room for <em>more.</em></h1><p>Create your account to book the good stuff.</p>
      <form className="form-stack" onSubmit={handleSubmit(submit)} noValidate>
        <label>Full name<input autoComplete="name" {...register('fullName')} aria-invalid={Boolean(errors.fullName)} />{errors.fullName && <small className="field-error">{errors.fullName.message}</small>}</label>
        <label>Email address<input type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} />{errors.email && <small className="field-error">{errors.email.message}</small>}</label>
        <label>Password<input type="password" autoComplete="new-password" {...register('password')} aria-invalid={Boolean(errors.password)} />{errors.password && <small className="field-error">{errors.password.message}</small>}<small className="field-hint">At least 10 characters, including upper and lowercase letters and a number.</small></label>
        <label>Confirm password<input type="password" autoComplete="new-password" {...register('confirmPassword')} aria-invalid={Boolean(errors.confirmPassword)} />{errors.confirmPassword && <small className="field-error">{errors.confirmPassword.message}</small>}</label>
        {errors.root && <p className="form-error" role="alert">{errors.root.message}</p>}
        <button className="button button-dark full-button" disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : 'Create account'}</button>
      </form>
      <div className="auth-switch">Already have an account? <Link to="/login">Log in <span>→</span></Link></div>
    </div></main>
  )
}

export default RegisterPage
