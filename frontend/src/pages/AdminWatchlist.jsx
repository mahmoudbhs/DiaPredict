import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminSidebar from '../components/AdminSidebar'

function riskLabel(v) {
  return v === 'eleve' ? 'ÃƒÂ©levÃƒÂ©' : v || 'Ã¢â‚¬â€'
}

export default function AdminWatchlist() {
  const navigate = useNavigate()
  const [rows, setRows] = useState([])
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    const raw = localStorage.getItem('all_predictions_history')
    setRows(raw ? JSON.parse(raw) : [])
  }, [])

  const watchlist = useMemo(() => {
    const scoreRow = (r) => {
      const p = Number(r.probability || 0)
      const pct = p > 1 ? p / 100 : p
      let score = 0
      if ((r.risk_label || r.risk) === 'eleve') score += 3
      if (pct >= 0.6) score += 2
      if (Number(r.bmi ?? r.BMI ?? 0) >= 30) score += 2
      const payload = r.payload_snapshot || {}
      if (Number(payload.HighBP ?? payload.hypertension ?? 0) === 1) score += 2
      if (Number(payload.PhysActivity ?? payload.physical_activity ?? 1) <= 1) score += 1
      if (Array.isArray(r.main_factors) && r.main_factors.length >= 2) score += 1
      return score
    }

    return rows
      .map((r) => ({ ...r, priority_score: scoreRow(r) }))
      .filter((r) => r.priority_score >= 3)
      .sort((a, b) => b.priority_score - a.priority_score)
  }, [rows])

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
          <header className="card">
            <h1 className="text-3xl font-bold text-teal-900">Patients ÃƒÂ  surveiller</h1>
            <p className="text-slate-600 mt-1">Priorisation des profils avec cumul de facteurs de risque.</p>
          </header>

          <section className="card">
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left border-b">
                    <th className="py-2">Patient</th><th>Email</th><th>Dernier risque</th><th>ProbabilitÃƒÂ©</th><th>IMC</th><th>Facteurs principaux</th><th>DerniÃƒÂ¨re analyse</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {watchlist.length === 0 && <tr><td colSpan={8} className="py-4 text-slate-500">Aucun patient prioritaire pour le moment.</td></tr>}
                  {watchlist.map((r, i) => (
                    <tr key={i} className="border-b">
                      <td className="py-2">{r.full_name || [r.first_name, r.last_name].filter(Boolean).join(' ') || 'Ã¢â‚¬â€'}</td>
                      <td>{r.email || 'Ã¢â‚¬â€'}</td>
                      <td>{riskLabel(r.risk_label || r.risk)}</td>
                      <td>{typeof r.probability === 'number' ? `${(r.probability > 1 ? r.probability : r.probability * 100).toFixed(2)}%` : 'Ã¢â‚¬â€'}</td>
                      <td>{r.bmi ?? r.BMI ?? 'Ã¢â‚¬â€'}</td>
                      <td>{Array.isArray(r.main_factors) ? r.main_factors.join(', ') : 'Ã¢â‚¬â€'}</td>
                      <td>{new Date(r.created_at || r.date).toLocaleString()}</td>
                      <td><button className="btn-soft" onClick={() => setSelected(r)}>Voir dÃƒÂ©tails</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </section>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full p-5">
            <div className="flex items-center justify-between mb-3"><h3 className="text-lg font-bold">DÃƒÂ©tails patient ÃƒÂ  surveiller</h3><button className="btn-soft" onClick={() => setSelected(null)}>Fermer</button></div>
            <div className="space-y-2 text-sm">
              <p><strong>Patient :</strong> {selected.full_name || [selected.first_name, selected.last_name].filter(Boolean).join(' ') || 'Ã¢â‚¬â€'}</p>
              <p><strong>Risque :</strong> {riskLabel(selected.risk_label || selected.risk)}</p>
              <p><strong>ProbabilitÃƒÂ© :</strong> {typeof selected.probability === 'number' ? `${(selected.probability > 1 ? selected.probability : selected.probability * 100).toFixed(2)}%` : 'Ã¢â‚¬â€'}</p>
              <p><strong>Facteurs frÃƒÂ©quents :</strong> {Array.isArray(selected.main_factors) ? selected.main_factors.join(', ') : 'Ã¢â‚¬â€'}</p>
              <p><strong>Recommandations rÃƒÂ©centes :</strong> {selected.recommendations || selected.recommendation || 'Ã¢â‚¬â€'}</p>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

