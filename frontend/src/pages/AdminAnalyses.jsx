import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminSidebar from '../components/AdminSidebar'
import HistoryTable from '../components/HistoryTable'

export default function AdminAnalyses() {
  const navigate = useNavigate()
  const raw = localStorage.getItem('all_predictions_history')
  const rows = raw ? JSON.parse(raw) : []

  const [q, setQ] = useState('')
  const [risk, setRisk] = useState('all')

  const filtered = useMemo(() => rows.filter((r) => {
    const text = `${r.full_name || ''} ${r.email || ''}`.toLowerCase()
    const qok = text.includes(q.toLowerCase())
    const rok = risk === 'all' ? true : (r.risk_label || r.risk) === risk
    return qok && rok
  }).sort((a, b) => new Date(b.created_at || b.date) - new Date(a.created_at || a.date)), [rows, q, risk])

  const logout = () => {
    localStorage.removeItem('currentUser')
    localStorage.removeItem('auth_token')
    navigate('/')
  }

  return (
    <main className="max-w-7xl mx-auto p-4 md:p-8">
      <div className="flex flex-col lg:flex-row gap-5">
        <AdminSidebar onLogout={logout} />
        <section className="flex-1 space-y-5">
          <header className="card"><h1 className="text-3xl font-bold text-teal-900">Analyses</h1></header>
          <section className="card grid md:grid-cols-3 gap-3">
            <input className="input" placeholder="Recherche patient/email" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="input" value={risk} onChange={(e) => setRisk(e.target.value)}><option value="all">Tous les risques</option><option value="faible">Faible</option><option value="moyen">Moyen</option><option value="eleve">Ã‰levÃ©</option></select>
          </section>
          <HistoryTable rows={filtered} />
        </section>
      </div>
    </main>
  )
}
