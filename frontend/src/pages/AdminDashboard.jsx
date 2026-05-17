import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import StatsCards from '../components/StatsCards'
import ChartsSection from '../components/ChartsSection'
import HistoryTable from '../components/HistoryTable'
import ModelMetrics from '../components/ModelMetrics'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [rates, setRates] = useState(null)
  const [modelReport, setModelReport] = useState(null)
  const [history, setHistory] = useState([])
  const [selectedRow, setSelectedRow] = useState(null)

  useEffect(() => {
    const load = async () => {
      const localRaw = localStorage.getItem('all_predictions_history')
      const localRows = localRaw ? JSON.parse(localRaw) : []

      const [s, r, m, h] = await Promise.allSettled([
        api.get('/dashboard/stats'),
        api.get('/stats/profiles').catch(() => api.get('/data/diabetes-rates')),
        api.get('/model/metrics').catch(() => api.get('/model/report')),
        api.get('/predict/history'),
      ])
      if (s.status === 'fulfilled') setStats(s.value.data)
      if (r.status === 'fulfilled') setRates(r.value.data)
      if (m.status === 'fulfilled') setModelReport(m.value.data)

      let finalHistory = localRows
      if (h.status === 'fulfilled') {
        const remoteRows = h.value.data || []
        const merged = [...localRows]
        for (const row of remoteRows) {
          const key = `${row.created_at}|${row.probability}|${row.bmi}|${row.glucose}`
          const exists = merged.some((x) => `${x.created_at || x.date}|${x.probability}|${x.bmi ?? x.BMI}|${x.glucose}` === key)
          if (!exists) merged.push(row)
        }
        finalHistory = merged.sort((a, b) => new Date(b.created_at || b.date) - new Date(a.created_at || a.date))
        localStorage.setItem('all_predictions_history', JSON.stringify(finalHistory))
      }
      setHistory(finalHistory)
    }
    load()
  }, [])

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
            <h1 className="text-3xl font-bold text-teal-900">DiaPredict AI / Admin Dashboard</h1>
            <p className="text-slate-600 mt-1">Pilotage global des analyses, statistiques et indicateurs IA.</p>
          </header>

          <StatsCards stats={stats} history={history} />
          <ChartsSection stats={stats} rates={rates} />
          <HistoryTable rows={history} onView={setSelectedRow} />
          <ModelMetrics report={modelReport} />
        </section>
      </div>

      {selectedRow && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold">DÃ©tails de lâ€™analyse</h3>
              <button className="btn-soft" onClick={() => setSelectedRow(null)}>Fermer</button>
            </div>
            <div className="space-y-2 text-sm">
              <p><strong>Patient :</strong> {selectedRow.full_name || [selectedRow.first_name, selectedRow.last_name].filter(Boolean).join(' ') || 'â€”'}</p>
              <p><strong>Date :</strong> {new Date(selectedRow.created_at || selectedRow.date).toLocaleString()}</p>
              <p><strong>Risque :</strong> {selectedRow.risk_label || selectedRow.risk || 'â€”'}</p>
              <p><strong>ProbabilitÃ© :</strong> {typeof selectedRow.probability === 'number' ? (selectedRow.probability > 1 ? `${selectedRow.probability.toFixed(2)}%` : `${(selectedRow.probability * 100).toFixed(2)}%`) : 'â€”'}</p>
              <p><strong>IMC :</strong> {selectedRow.bmi ?? selectedRow.BMI ?? 'â€”'}</p>
              <p><strong>GlycÃ©mie :</strong> {selectedRow.glucose ?? 'â€”'}</p>
              <p><strong>Facteurs principaux :</strong> {Array.isArray(selectedRow.main_factors) ? selectedRow.main_factors.join(', ') : 'â€”'}</p>
              <p><strong>Recommandations :</strong> {selectedRow.recommendations || selectedRow.recommendation || 'â€”'}</p>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
