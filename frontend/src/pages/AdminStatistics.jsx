import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../api'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminStatistics() {
  const navigate = useNavigate()
  const [profiles, setProfiles] = useState(null)
  const [globalRows, setGlobalRows] = useState([])

  useEffect(() => {
    const load = async () => {
      const p = await api.get('/stats/profiles').catch(() => null)
      if (p.data) setProfiles(p.data)
      const raw = localStorage.getItem('all_predictions_history')
      setGlobalRows(raw ? JSON.parse(raw) : [])
    }
    load()
  }, [])

  const daily = useMemo(() => {
    const map = {}
    globalRows.forEach((r) => {
      const d = new Date(r.created_at || r.date).toISOString().slice(0, 10)
      map[d] = (map[d] || 0) + 1
    })
    return Object.entries(map).map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date))
  }, [globalRows])

  const dist = useMemo(() => {
    const map = { faible: 0, moyen: 0, eleve: 0 }
    globalRows.forEach((r) => { map[r.risk_label || r.risk] = (map[r.risk_label || r.risk] || 0) + 1 })
    return Object.entries(map).map(([risk, count]) => ({ risk, count }))
  }, [globalRows])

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
          <header className="card"><h1 className="text-3xl font-bold text-teal-900">Statistiques</h1></header>

          <section className="card grid lg:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold mb-2">Distribution des risques réels</h3>
              <ResponsiveContainer width="100%" height={250}><BarChart data={dist}><XAxis dataKey="risk" /><YAxis /><Tooltip /><Bar dataKey="count" fill="#0f766e" /></BarChart></ResponsiveContainer>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Analyses par jour</h3>
              <ResponsiveContainer width="100%" height={250}><LineChart data={daily}><XAxis dataKey="date" hide /><YAxis /><Tooltip /><Line type="monotone" dataKey="count" stroke="#0284c7" strokeWidth={2} /></LineChart></ResponsiveContainer>
            </div>
          </section>

          <section className="card grid lg:grid-cols-3 gap-4">
            <div><h4 className="font-semibold mb-2">Taux par âge</h4><pre className="text-xs bg-slate-50 p-2 rounded">{JSON.stringify(profiles.age_rate || [], null, 2)}</pre></div>
            <div><h4 className="font-semibold mb-2">Taux par IMC</h4><pre className="text-xs bg-slate-50 p-2 rounded">{JSON.stringify(profiles.bmi_rate || [], null, 2)}</pre></div>
            <div><h4 className="font-semibold mb-2">Taux par activité</h4><pre className="text-xs bg-slate-50 p-2 rounded">{JSON.stringify(profiles.physical_activity_rate || [], null, 2)}</pre></div>
          </section>
        </section>
      </div>
    </main>
  )
}
