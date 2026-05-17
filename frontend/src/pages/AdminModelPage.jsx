import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../api'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminModelPage() {
  const navigate = useNavigate()
  const [metrics, setMetrics] = useState(null)
  const [importance, setImportance] = useState([])

  useEffect(() => {
    const load = async () => {
      const [m, fi] = await Promise.allSettled([api.get('/model/metrics'), api.get('/model/feature-importance')])
      if (m.status === 'fulfilled') setMetrics(m.value.data)
      if (fi.status === 'fulfilled') setImportance(fi.value.data)
    }
    load()
  }, [])

  const logout = () => {
    localStorage.removeItem('currentUser')
    localStorage.removeItem('auth_token')
    navigate('/')
  }

  const pct = (v) => (typeof v === 'number' ? `${(v * 100).toFixed(2)} %` : 'Ã¢â‚¬â€')

  return (
    <main className="max-w-7xl mx-auto p-4 md:p-8">
      <div className="flex flex-col lg:flex-row gap-5">
        <AdminSidebar onLogout={logout} />
        <section className="flex-1 space-y-5">
          <header className="card">
            <h1 className="text-3xl font-bold text-teal-900">ModÃƒÂ¨le IA</h1>
            <p className="text-slate-600 mt-1">Dataset utilisÃƒÂ©: CDC Diabetes Health Indicators. Objectif: prÃƒÂ©dire un risque de diabÃƒÂ¨te (aide ÃƒÂ  la prÃƒÂ©vention).</p>
          </header>

          <section className="card grid md:grid-cols-2 gap-3 text-sm">
            <p><strong>ModÃƒÂ¨le :</strong> {metrics.selected_model || 'Ã¢â‚¬â€'}</p>
            <p><strong>Seuil optimal :</strong> {typeof metrics.decision_threshold === 'number' ? metrics.decision_threshold.toFixed(2) : 'Ã¢â‚¬â€'}</p>
            <p><strong>Accuracy :</strong> {pct(metrics.metrics.accuracy)}</p>
            <p><strong>Precision :</strong> {pct(metrics.metrics.precision)}</p>
            <p><strong>Recall :</strong> {pct(metrics.metrics.recall)}</p>
            <p><strong>F1-score :</strong> {pct(metrics.metrics.f1)}</p>
            <p><strong>ROC-AUC :</strong> {pct(metrics.metrics.roc_auc)}</p>
            <p><strong>Faux positifs :</strong> {Number(metrics.false_positives ?? 0)}</p>
            <p><strong>Faux nÃƒÂ©gatifs :</strong> {Number(metrics.false_negatives ?? 0)}</p>
          </section>

          <section className="card">
            <h2 className="text-xl font-semibold mb-2">Top facteurs influenÃƒÂ§ant le modÃƒÂ¨le</h2>
            {importance.length === 0 && <p className="text-slate-500">DonnÃƒÂ©es indisponibles.</p>}
            {importance.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={importance.slice(0, 10)} layout="vertical">
                  <XAxis type="number" />
                  <YAxis dataKey="feature" type="category" width={110} />
                  <Tooltip />
                  <Bar dataKey="importance" fill="#0f766e" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </section>

          <section className="card text-sm text-slate-700 space-y-2">
            <p><strong>InterprÃƒÂ©tation :</strong> Le modÃƒÂ¨le privilÃƒÂ©gie la dÃƒÂ©tection des profils ÃƒÂ  risque. Cela limite les faux nÃƒÂ©gatifs, mais peut augmenter les faux positifs.</p>
            <p><strong>Limites :</strong> Les donnÃƒÂ©es sont dÃƒÂ©claratives, le modÃƒÂ¨le ne remplace pas une ÃƒÂ©valuation clinique, et certaines variables contextuelles peuvent manquer.</p>
            <p><strong>Disclaimer mÃƒÂ©dical :</strong> Outil dÃ¢â‚¬â„¢aide ÃƒÂ  la prÃƒÂ©vention. Ne remplace pas un diagnostic mÃƒÂ©dical.</p>
          </section>
        </section>
      </div>
    </main>
  )
}

