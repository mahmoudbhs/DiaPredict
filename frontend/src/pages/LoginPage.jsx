import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../api'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [isSignup, setIsSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setIsSignup(location.pathname === '/register')
  }, [location.pathname])

  const subtitle = useMemo(
    () => (isSignup ? 'Créez votre espace patient sécurisé' : 'Plateforme intelligente de prévention du diabète'),
    [isSignup],
  )

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isSignup && name.trim().length < 2) {
        setError('Le nom complet doit contenir au moins 2 caractères.')
        setLoading(false)
        return
      }
      if (password.length < 6) {
        setError('Le mot de passe doit contenir au moins 6 caractères.')
        setLoading(false)
        return
      }

      const endpoint = isSignup ? '/auth/register' : '/auth/login'
      const payload = isSignup ? { email, password, full_name: name.trim() || 'Patient' } : { email, password }
      const { data } = await api.post(endpoint, payload)

      localStorage.setItem('auth_token', data.token)
      localStorage.setItem('currentUser', JSON.stringify({ id: data.user_id, email: data.email, role: data.role, name: data.full_name }))
      navigate(data.role === 'admin' ? '/admin' : '/dashboard')
    } catch (err) {
      const detail = err?.response?.data?.detail
      if (Array.isArray(detail) && detail.length > 0) {
        const first = detail[0]
        const loc = Array.isArray(first?.loc) ? first.loc.join('.') : 'champ'
        setError(`${loc}: ${first?.msg || 'valeur invalide'}`)
      } else if (typeof detail === 'string') {
        setError(detail)
      } else if (err?.message) {
        setError(`Erreur réseau: ${err.message}`)
      } else {
        setError('Connexion impossible. Veuillez rÃ©essayer.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <section className="card w-full max-w-md">
        <h1 className="text-3xl font-bold text-teal-900 dark:text-cyan-300">DiabPredict</h1>
        <p className="text-slate-600 dark:text-slate-300 mt-1">{subtitle}</p>
        <form className="mt-6 space-y-3" onSubmit={submit}>
          {isSignup && (
            <label className="field">
              Nom complet
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
          )}
          <label className="field">
            Email
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="field">
            Mot de passe
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <p className="alert-error">{error}</p>}
          <button className="btn-primary w-full" type="submit" disabled={loading}>
            {loading ? 'Chargement...' : isSignup ? 'CrÃ©er mon compte patient' : 'Se connecter'}
          </button>
        </form>
        <button className="mt-3 text-sm underline text-slate-700 dark:text-slate-300" onClick={() => setIsSignup((v) => !v)}>
          {isSignup ? 'J’ai déjà un compte' : 'Créer un compte patient'}
        </button>
      </section>
    </main>
  )
}

