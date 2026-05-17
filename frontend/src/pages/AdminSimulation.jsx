import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import AdminSidebar from '../components/AdminSidebar'
import ResultCard from '../components/ResultCard'

const profiles = {
  'Profil jeune actif': { age: 25, bmi: 23, hypertension: 0, glucose: 90, physical_activity: 5, family_history: 0 },
  'Profil senior hypertendu': { age: 68, bmi: 29, hypertension: 1, glucose: 150, physical_activity: 1, family_history: 1 },
  'Profil IMC élevé sans activité': { age: 45, bmi: 35, hypertension: 1, glucose: 160, physical_activity: 0, family_history: 1 },
  'Profil fumeur avec cholestérol élevé': { age: 52, bmi: 31, hypertension: 1, glucose: 145, physical_activity: 1, family_history: 1 },
}

export default function AdminSimulation() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState('Profil jeune actif')
  const [result, setResult] = useState(null)

  const run = async () => {
    const payload = profiles[selected]
    const { data } = await api.post('/predict', payload)
    setResult(data)
  }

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
          <header className="card"><h1 className="text-3xl font-bold text-teal-900">Simulation</h1><p className="text-slate-600">Test de profils fictifs (sans enregistrement patient local).</p></header>
          <section className="card flex flex-wrap gap-3 items-end">
            <label className="field min-w-64">Profil<select className="input" value={selected} onChange={(e) => setSelected(e.target.value)}>{Object.keys(profiles).map((p) => <option key={p}>{p}</option>)}</select></label>
            <button className="btn-primary" onClick={run}>Lancer la simulation</button>
          </section>
          <ResultCard result={result} context={profiles[selected]} />
        </section>
      </div>
    </main>
  )
}
