import { useEffect, useMemo, useState } from 'react'
import api from '../api'
import { BmiScatter, RatesBar, RiskPie } from '../components/Charts'

const initialForm = { age: 35, bmi: 27, hypertension: 0, glucose: 115, physical_activity: 3, family_history: 0,
}

const metricTone = (v) => {
  const n = Number(v || 0)
  if (n >= 0.75) return 'bg-emerald-100 text-emerald-800'
  if (n >= 0.5) return 'bg-amber-100 text-amber-800'
  return 'bg-rose-100 text-rose-800'
}

const riskTone = (label) => {
  if (label === 'faible') return 'bg-emerald-100 text-emerald-800 border-emerald-200'
  if (label === 'moyen') return 'bg-amber-100 text-amber-800 border-amber-200'
  return 'bg-rose-100 text-rose-800 border-rose-200'
}

const riskLabelFr = (label) => {
  if (label === 'faible') return 'faible'
  if (label === 'moyen') return 'moyen'
  return 'élevé'
}

const riskMessage = (label) => {
  if (label === 'faible') return 'Votre profil présente un risque faible. Continuez à maintenir de bonnes habitudes de santé.'
  if (label === 'moyen') return 'Votre profil présente un risque modéré. Il est recommandé d’améliorer certains facteurs de mode de vie.'
  return 'Votre profil présente un risque élevé. Il est recommandé de consulter un professionnel de santé.'
}

export default function DashboardPage() {
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [stats, setStats] = useState(null)
  const [modelReport, setModelReport] = useState(null)
  const [rates, setRates] = useState(null)

  const loadData = async () => {
    const [h, s, mr, dr] = await Promise.allSettled([
      api.get('/predict/history'),
      api.get('/dashboard/stats'),
      api.get('/model/report'),
      api.get('/data/diabetes-rates'),
    ])

    if (h.status === 'fulfilled') setHistory(h.value.data)
    if (s.status === 'fulfilled') setStats(s.value.data)
    if (mr.status === 'fulfilled') setModelReport(mr.value.data)
    if (dr.status === 'fulfilled') setRates(dr.value.data)
  }

  useEffect(() => {
    loadData()
  }, [])

  const submitPredict = async (e) => {
    e.preventDefault()
    const payload = { age: Number(form.age), bmi: Number(form.bmi), hypertension: Number(form.hypertension), glucose: Number(form.glucose), physical_activity: Number(form.physical_activity), family_history: Number(form.family_history),
    }
    const { data } = await api.post('/predict', payload)
    setResult(data)
    await loadData()
  }

  const overview = useMemo(() => {
    const analyses = history.length
    const riskMean = stats.avg_probability  0
    const highRisk = history.filter((r) => r.risk_label === 'eleve').length
    const bmiMean = history.length
      ? (history.reduce((acc, r) => acc + Number(r.bmi || 0), 0) / history.length).toFixed(2)
      : '—'
    return { analyses, riskMean, highRisk, bmiMean }
  }, [history, stats])

  const confusion = modelReport.confusion_matrix.matrix || null
  const falsePositives = confusion.[0].[1]  '—'
  const falseNegatives = confusion.[1].[0]  '—'
  const displayedProbability = Number(result.probability || 0)

  return (
    <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-5">
      <header className="card">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold text-teal-900">DiaPredict AI / Diabetes Care Dashboard</h1>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-200">Prototype IA</span>
        </div>
        <p className="text-slate-600 mt-1">Plateforme santé pour évaluer le risque de diabète et piloter les données.</p>
      </header>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <article className="card">
          <p className="text-sm text-slate-500">Analyses effectuées</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{overview.analyses  0}</p>
        </article>
        <article className="card">
          <p className="text-sm text-slate-500">Risque moyen</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{Number(overview.riskMean || 0).toFixed(2)} %</p>
        </article>
        <article className="card">
          <p className="text-sm text-slate-500">Cas à risque élevé</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{overview.highRisk  0}</p>
        </article>
        <article className="card">
          <p className="text-sm text-slate-500">IMC moyen</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{overview.bmiMean}</p>
        </article>
      </section>

      <section className="grid lg:grid-cols-2 gap-5">
        <form className="card space-y-3" onSubmit={submitPredict}>
          <h2 className="text-xl font-semibold">Formulaire santé</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="text-sm text-slate-700">Âge (ans)
              <input className="input mt-1" type="number" min="18" max="100" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            </label>
            <label className="text-sm text-slate-700">IMC (kg/m²)
              <input className="input mt-1" type="number" min="10" max="60" step="0.1" value={form.bmi} onChange={(e) => setForm({ ...form, bmi: e.target.value })} />
            </label>
            <label className="text-sm text-slate-700">Glycémie (mg/dL)
              <input className="input mt-1" type="number" min="50" max="300" value={form.glucose} onChange={(e) => setForm({ ...form, glucose: e.target.value })} />
            </label>
            <label className="text-sm text-slate-700">Activité physique (jours/semaine)
              <input className="input mt-1" type="number" min="0" max="7" value={form.physical_activity} onChange={(e) => setForm({ ...form, physical_activity: e.target.value })} />
            </label>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="text-sm text-slate-700">Hypertension diagnostiquée
              <select className="input mt-1" value={form.hypertension} onChange={(e) => setForm({ ...form, hypertension: e.target.value })}>
                <option value={0}>Non</option>
                <option value={1}>Oui</option>
              </select>
            </label>
            <label className="text-sm text-slate-700">Antécédents familiaux de diabète
              <select className="input mt-1" value={form.family_history} onChange={(e) => setForm({ ...form, family_history: e.target.value })}>
                <option value={0}>Non</option>
                <option value={1}>Oui</option>
              </select>
            </label>
          </div>
          <button className="btn-primary w-full" type="submit">Analyser mon risque</button>
        </form>

        <article className="card space-y-3">
          <h2 className="text-xl font-semibold">Résultat et conseils</h2>
          {!result && <p className="text-slate-600">Aucune analyse enregistrée. Effectuez une première prédiction pour générer les graphiques.</p>}
          {result && (
            <>
              <div className="flex items-center justify-between gap-3">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${riskTone(result.risk_label)}`}>
                  Risque {riskLabelFr(result.risk_label)}
                </span>
                <p className="text-3xl font-bold text-slate-900">{displayedProbability.toFixed(2)} %</p>
              </div>

              <div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-600" style={{ width: `${Math.max(0, Math.min(displayedProbability, 100))}%` }} />
                </div>
              </div>

              <p className="text-sm text-slate-700">{riskMessage(result.risk_label)}</p>
              <p><strong>Facteurs principaux :</strong> {result.top_factors.join(', ')}</p>
              <p><strong>Recommandations préventives :</strong> {result.recommendation}</p>
              {result.ai_analysis && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-slate-700">
                  <p className="font-semibold text-emerald-900 mb-1">Analyse finale assistée par IA</p>
                  <p>{result.ai_analysis}</p>
                </div>
              )}

              <div className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-slate-700">
                Cette prédiction est fournie à titre informatif et ne remplace pas un diagnostic médical. En cas de doute, consultez un professionnel de santé.
              </div>
            </>
          )}
        </article>
      </section>

      <section className="grid lg:grid-cols-2 gap-5">
        <div className="card">
          <h2 className="text-xl font-semibold mb-2">Distribution des risques</h2>
          <RiskPie data={stats.risk_distribution} />
        </div>
        <div className="card">
          <h2 className="text-xl font-semibold mb-2">IMC vs probabilité</h2>
          <BmiScatter data={stats.bmi_vs_probability} />
        </div>
      </section>

      <section className="card">
        <h2 className="text-xl font-semibold">Historique des analyses</h2>
        <div className="overflow-auto mt-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2">Date</th>
                <th>Risque</th>
                <th>Probabilité</th>
                <th>IMC</th>
                <th>Glycémie</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-5 text-slate-500">Aucune analyse enregistrée. Effectuez une première prédiction pour générer les graphiques.</td>
                </tr>
              )}
              {history.map((r) => (
                <tr key={r.id} className="border-b">
                  <td className="py-2">{new Date(r.created_at).toLocaleString()}</td>
                  <td>{riskLabelFr(r.risk_label)}</td>
                  <td>{(r.probability * 100).toFixed(2)}%</td>
                  <td>{r.bmi}</td>
                  <td>{r.glucose}</td>
                  <td>
                    <button type="button" className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700">Voir détails</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-semibold">Évaluation du modèle IA</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <article className="rounded-xl border border-slate-200 p-3"><p className="text-xs text-slate-500">Accuracy</p><p className={`text-lg font-bold inline-block mt-1 px-2 py-0.5 rounded ${metricTone(modelReport.metrics.accuracy)}`}>{modelReport.metrics.accuracy != null  Number(modelReport.metrics.accuracy).toFixed(4) : '—'}</p></article>
          <article className="rounded-xl border border-slate-200 p-3"><p className="text-xs text-slate-500">Precision</p><p className={`text-lg font-bold inline-block mt-1 px-2 py-0.5 rounded ${metricTone(modelReport.metrics.precision)}`}>{modelReport.metrics.precision != null  Number(modelReport.metrics.precision).toFixed(4) : '—'}</p></article>
          <article className="rounded-xl border border-slate-200 p-3"><p className="text-xs text-slate-500">Recall</p><p className={`text-lg font-bold inline-block mt-1 px-2 py-0.5 rounded ${metricTone(modelReport.metrics.recall)}`}>{modelReport.metrics.recall != null  Number(modelReport.metrics.recall).toFixed(4) : '—'}</p></article>
          <article className="rounded-xl border border-slate-200 p-3"><p className="text-xs text-slate-500">F1-score</p><p className={`text-lg font-bold inline-block mt-1 px-2 py-0.5 rounded ${metricTone(modelReport.metrics.f1)}`}>{modelReport.metrics.f1 != null  Number(modelReport.metrics.f1).toFixed(4) : '—'}</p></article>
          <article className="rounded-xl border border-slate-200 p-3"><p className="text-xs text-slate-500">Faux positifs</p><p className="text-lg font-bold mt-1">{falsePositives}</p></article>
          <article className="rounded-xl border border-slate-200 p-3"><p className="text-xs text-slate-500">Faux négatifs</p><p className="text-lg font-bold mt-1">{falseNegatives}</p></article>
        </div>
      </section>

      <section className="card">
        <h2 className="text-xl font-semibold mb-3">Taux de diabète par profils</h2>
        <div className="grid lg:grid-cols-3 gap-4">
          <article className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="font-semibold mb-2">Par âge</h3><RatesBar title="" data={rates.age_rate} /></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="font-semibold mb-2">Par IMC</h3><RatesBar title="" data={rates.bmi_rate} /></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="font-semibold mb-2">Par activité physique</h3><RatesBar title="" data={rates.physical_activity_rate} /></article>
        </div>
      </section>

      <footer className="text-center text-xs text-slate-500 pb-3">
        DiaPredict AI est un outil d’aide à la prévention. Il ne remplace pas une consultation médicale.
      </footer>
    </main>
  )
}
