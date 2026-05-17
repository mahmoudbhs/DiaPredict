import { Link } from 'react-router-dom'
import { useState } from 'react'
import api from '../api'

export default function ContactPage() {
  const [form, setForm] = useState({ full_name: '', email: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const onChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      await api.post('/contact', form)
      setSuccess('Message envoyé avec succès. Merci, notre équipe vous répondra rapidement.')
      setForm({ full_name: '', email: '', message: '' })
    } catch (err) {
      const apiMessage = err?.response?.data?.detail
      setError(typeof apiMessage === 'string' ? apiMessage : 'Envoi impossible. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-3xl border border-slate-200 bg-white/85 p-6 shadow-lg backdrop-blur md:p-10 dark:border-slate-800 dark:bg-slate-900/85">
          <p className="mb-3 inline-flex rounded-full bg-cyan-500/10 px-4 py-1 text-sm font-semibold text-cyan-700 dark:text-cyan-300">
            Contact
          </p>
          <h1 className="text-3xl font-bold text-slate-900 md:text-4xl dark:text-slate-100">
            Notre équipe vous répond rapidement
          </h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Une question sur votre compte, vos résultats ou l&apos;utilisation de la plateforme ? Contactez-nous et nous
            vous aiderons au plus vite.
          </p>

          <div className="mt-6 space-y-3 text-sm">
            <p className="rounded-xl border border-slate-200 bg-white p-3 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Email : <span className="font-semibold">support@diabpredict.com</span>
            </p>
            <p className="rounded-xl border border-slate-200 bg-white p-3 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Téléphone : <span className="font-semibold">+33 1 84 00 00 00</span>
            </p>
            <p className="rounded-xl border border-slate-200 bg-white p-3 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Horaires : <span className="font-semibold">Lundi - Vendredi, 9h00 - 18h00</span>
            </p>
          </div>
        </article>

        <article className="rounded-3xl border border-slate-200 bg-white/85 p-6 shadow-lg backdrop-blur md:p-10 dark:border-slate-800 dark:bg-slate-900/85">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Envoyer un message</h2>
          <form className="mt-4 space-y-4" onSubmit={onSubmit}>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Nom complet</label>
              <input
                value={form.full_name}
                onChange={onChange('full_name')}
                className="input dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                placeholder="Votre nom"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={onChange('email')}
                className="input dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                placeholder="vous@email.com"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Message</label>
              <textarea
                rows={5}
                value={form.message}
                onChange={onChange('message')}
                className="input dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                placeholder="Décrivez votre besoin..."
                required
              />
            </div>
            {error ? (
              <p className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-700/60 dark:bg-rose-900/20 dark:text-rose-200">
                {error}
              </p>
            ) : null}
            {success ? (
              <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-700/60 dark:bg-emerald-900/20 dark:text-emerald-200">
                {success}
              </p>
            ) : null}
            <button type="submit" disabled={loading} className="btn-primary w-full rounded-xl py-3 disabled:opacity-70">
              {loading ? 'Envoi...' : 'Envoyer'}
            </button>
          </form>

          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Besoin d&apos;accéder à votre espace sécurisé ?{' '}
            <Link to="/login" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">
              Se connecter
            </Link>
          </p>
        </article>
      </section>
    </main>
  )
}
