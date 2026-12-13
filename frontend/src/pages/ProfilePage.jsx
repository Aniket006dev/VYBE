import { ArrowRight, LogOut, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null

  function signOut() {
    logout()
    navigate('/', { replace: true })
  }

  return <main className="page-container profile-page"><div className="eyebrow section-eyebrow">YOUR ACCOUNT</div><h1 className="page-title">Hello, <em>{user.fullName.split(' ')[0]}.</em></h1><section className="profile-card"><div className="profile-avatar"><UserRound size={24} /></div><div><h2>{user.fullName}</h2><p>{user.email}</p><span className="status-pill confirmed">{user.role}</span></div></section><div className="profile-actions"><Link className="button button-dark" to="/my-bookings">View my bookings <ArrowRight size={16} /></Link><button className="button button-quiet" onClick={signOut}><LogOut size={16} /> Log out</button></div></main>
}

export default ProfilePage
