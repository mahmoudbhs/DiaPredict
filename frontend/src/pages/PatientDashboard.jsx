import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { jsPDF } from 'jspdf'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../api'
import HealthForm from '../components/HealthForm'
import ResultCard from '../components/ResultCard'
import HistoryTable from '../components/HistoryTable'

const checklistTemplate = [
  'J’ai marché au moins 30 minutes.',
  'J’ai mangé des légumes aujourd’hui.',
  'J’ai limité les boissons sucrées.',
  'J’ai surveillé ma tension si nécessaire.',
  'J’ai dormi suffisamment.',
  'J’ai suivi mon plan santé.',
]

function buildHealthPlan(result, payload) {
  if (!result) return []
  const list = []
  const risk = result.risk_label

  list.push({
    title: 'Refaire une analyse dans 30 jours',
    description: 'Suivre l’évolution de votre profil et ajuster vos habitudes.',
    priority: 'moyenne',
    status: 'à faire',
  })

  if (Number(payload.physical_activity || 0) <= 2) {
    list.push({
      title: 'Augmenter progressivement l’activité physique',
      description: 'Objectif: 30 minutes de marche, 4 à 5 jours/semaine.',
      priority: 'haute',
      status: 'à faire',
    })
  }

  if (Number(payload.bmi || 0) >= 30) {
    list.push({
      title: 'Travailler la gestion du poids',
      description: 'Réduire progressivement l’IMC via une alimentation équilibrée.',
      priority: 'haute',
      status: 'à faire',
    })
  }

  if (Number(payload.hypertension || 0) === 1) {
    list.push({
      title: 'Surveiller la tension artérielle',
      description: 'Tenir un suivi régulier et en parler en consultation.',
      priority: 'haute',
      status: 'à faire',
    })
  }

  if (Number(payload.HighChol || 0) === 1) {
    list.push({
      title: 'Améliorer le profil lipidique',
      description: 'Limiter les graisses saturées et favoriser les fibres.',
      priority: 'moyenne',
      status: 'à faire',
    })
  }

  if (Number(payload.Fruits || 0) === 0 || Number(payload.Veggies || 0) === 0) {
    list.push({
      title: 'Augmenter fruits et légumes',
      description: 'Ajouter des portions quotidiennes pour améliorer l’hygiène alimentaire.',
      priority: 'moyenne',
      status: 'à faire',
    })
  }

  if (Number(payload.Smoker || 0) === 1) {
    list.push({
      title: 'Réduire le tabac',
      description: 'Mettre en place une réduction progressive avec aide professionnelle si besoin.',
      priority: 'haute',
      status: 'à faire',
    })
  }

  if (risk === 'eleve') {
    list.push({
      title: 'Consulter un professionnel de santé',
      description: 'Demander un avis clinique pour un bilan personnalisé.',
      priority: 'haute',
      status: 'à faire',
    })
  }

  return list
}

function preventionScore(payload) {
  if (!payload) return 0
  let s = 0
  if (Number(payload.PhysActivity || 0) === 1) s += 15
  if (Number(payload.Smoker || 0) === 0) s += 15
  if (Number(payload.Fruits || 0) === 1) s += 10
  if (Number(payload.Veggies || 0) === 1) s += 10
  if (Number(payload.bmi || 0) < 30) s += 20
  if (Number(payload.hypertension || 0) === 0) s += 15
  if (Number(payload.HighChol || 0) === 0) s += 10
  if (Number(payload.AnyHealthcare || 0) === 1) s += 5
  return s
}

export default function PatientDashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('currentUser') || '{}')
  const planKey = `health_plan_${user.email || 'patient'}`
  const checklistKey = `prevention_checklist_${user.email || 'patient'}`

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [lastPayload, setLastPayload] = useState(null)
  const [draftRow, setDraftRow] = useState(null)
  const [justSaved, setJustSaved] = useState(false)
  const [history, setHistory] = useState([])
  const [plan, setPlan] = useState(() => {
    const raw = localStorage.getItem(planKey)
    return raw ? JSON.parse(raw) : []
  })
  const [checklist, setChecklist] = useState(() => {
    const raw = localStorage.getItem(checklistKey)
    if (raw) return JSON.parse(raw)
    return checklistTemplate.map((label) => ({ label, checked: false }))
  })
  const [selectedRow, setSelectedRow] = useState(null)

  const loadHistory = async () => {
    const { data } = await api.get('/predict/history')
    setHistory(Array.isArray(data) ? data : [])
  }

  useEffect(() => {
    loadHistory().catch(() => {})
  }, [])

  const logout = () => {
    localStorage.removeItem('currentUser')
    localStorage.removeItem('auth_token')
    navigate('/')
  }

  const onSubmit = async (payload, identity) => {
    try {
      setLoading(true)
      setSubmitError('')
      setJustSaved(false)
      setLastPayload(payload)
      const { data } = await api.post('/predict', payload)
      setResult(data)

      const firstName = identity.firstName || user.name?.split(' ')?.[0] || ''
      const lastName = identity.lastName || user.name?.split(' ').slice(1).join(' ') || ''
      const fullName = [firstName, lastName].filter(Boolean).join(' ').trim()

      const row = {
        date: new Date().toISOString(),
        first_name: firstName,
        last_name: lastName,
        full_name: fullName,
        email: user.email || '',
        risk: data.risk_label,
        probability: Number(data.probability || 0),
        BMI: Number(payload.bmi),
        glucose: Number(payload.glucose),
        main_factors: data.top_factors || [],
        recommendations: data.recommendation || '',
        payload_snapshot: payload,
      }

      setDraftRow(row)
      const generatedPlan = buildHealthPlan(data, payload)
      setPlan(generatedPlan)
      localStorage.setItem(planKey, JSON.stringify(generatedPlan))
      await loadHistory()
      setJustSaved(true)
    } catch (err) {
      const status = err?.response?.status
      const detail = err?.response?.data?.detail
      if (status === 401) {
        setSubmitError('Session expirée. Veuillez vous reconnecter pour lancer l’analyse.')
      } else if (status === 422) {
        setSubmitError('Données invalides. Vérifiez les champs obligatoires (ex: âge 18-100, glycémie positive).')
      } else if (typeof detail === 'string' && detail) {
        setSubmitError(detail)
      } else {
        setSubmitError('Analyse indisponible pour le moment. Veuillez réessayer.')
      }
    } finally {
      setLoading(false)
    }
  }

  const saveCurrentResult = () => {
    if (!draftRow) return
    loadHistory().catch(() => {})
    setJustSaved(true)
  }

  const resetPrediction = () => {
    setResult(null)
    setLastPayload(null)
    setDraftRow(null)
    setJustSaved(false)
  }

  const togglePlanStatus = (idx, status) => {
    const updated = plan.map((p, i) => (i === idx ? { ...p, status } : p))
    setPlan(updated)
    localStorage.setItem(planKey, JSON.stringify(updated))
  }

  const toggleChecklist = (idx) => {
    const updated = checklist.map((c, i) => (i === idx ? { ...c, checked: !c.checked } : c))
    setChecklist(updated)
    localStorage.setItem(checklistKey, JSON.stringify(updated))
  }

  const checklistProgress = useMemo(() => {
    if (!checklist.length) return 0
    const done = checklist.filter((c) => c.checked).length
    return Math.round((done / checklist.length) * 100)
  }, [checklist])

  const riskSeries = useMemo(() => {
    return [...history].reverse().map((r) => ({
      date: new Date(r.created_at || r.date).toLocaleDateString(),
      probability: Number(r.probability > 1 ? r.probability : r.probability * 100),
      risk: r.risk_label || r.risk,
    }))
  }, [history])

  const patientName = useMemo(() => user.name || 'Patient', [user])
  const score = preventionScore(lastPayload)
  const scoreBadge = score < 40 ? 'faible' : score < 70 ? 'correct' : 'bon'

  const downloadPdf = () => {
    const doc = new jsPDF()
    const now = new Date().toLocaleString()
    let y = 15
    const add = (t) => {
      doc.text(t, 12, y)
      y += 7
    }

    doc.setFontSize(16)
    add('Rapport DiaPredict AI')
    doc.setFontSize(11)
    add(`Patient: ${patientName}`)
    add(`Email: ${user.email || '—'}`)
    add(`Date: ${now}`)
    add('')
    add(`Niveau de risque: ${result?.risk_label || '—'}`)
    add(`Probabilité: ${result ? Number(result.probability).toFixed(2) + ' %' : '—'}`)
    add(`Facteurs principaux: ${(result?.top_factors || []).join(', ') || '—'}`)
    add(`Recommandations: ${result?.recommendation || '—'}`)
    add('')
    add('Plan santé:')
    ;(plan || []).forEach((p) => add(`- ${p.title} [${p.priority}] (${p.status})`))
    add('')
    add('Disclaimer: Cette prédiction est fournie à titre informatif et ne remplace pas un diagnostic médical. En cas de doute, consultez un professionnel de santé.')

    const file = `rapport_diapredict_${patientName.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}`
    doc.save(file)
  }

  return (
    <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-5">
      <header className="card">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-teal-900">Bonjour, {patientName}</h1>
            <p className="text-slate-600 mt-1">Remplissez le formulaire ci-dessous pour obtenir une estimation personnalisée de votre risque de diabète.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
            <span className="h-14 min-w-[150px] w-full sm:w-auto inline-flex items-center justify-center rounded-2xl px-6 font-semibold whitespace-nowrap text-center leading-none bg-emerald-100 text-emerald-800 dark:bg-emerald-400/20 dark:text-emerald-200 transition-all hover:-translate-y-0.5 hover:shadow-md">
              Espace patient
            </span>
            <button className="h-14 min-w-[220px] w-full sm:w-auto inline-flex items-center justify-center rounded-2xl px-6 font-semibold whitespace-nowrap text-center leading-none text-sm bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100 transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-95" onClick={downloadPdf}>
              Télécharger mon rapport
            </button>
            <button className="h-14 min-w-[170px] w-full sm:w-auto inline-flex items-center justify-center rounded-2xl px-6 font-semibold whitespace-nowrap text-center leading-none bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100 transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-95" onClick={logout}>
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <section className="grid lg:grid-cols-2 gap-5">
        <HealthForm onSubmit={onSubmit} loading={loading} />
        <ResultCard result={result} context={lastPayload} onSave={saveCurrentResult} onReset={resetPrediction} canSave={Boolean(draftRow)} saved={justSaved} />
      </section>
      {submitError ? (
        <section className="rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-700/60 dark:bg-rose-900/20 dark:text-rose-200">
          {submitError}
        </section>
      ) : null}

      <section className="grid lg:grid-cols-2 gap-5">
        <article className="card space-y-3">
          <h2 className="text-xl font-semibold">Mon plan santé</h2>
          {plan.length === 0 && <p className="text-slate-500">Lancez une analyse pour générer un plan personnalisé.</p>}
          {plan.map((p, i) => (
            <div key={i} className="rounded-xl border border-slate-200 p-3">
              <p className="font-semibold">{p.title}</p>
              <p className="text-sm text-slate-600">{p.description}</p>
              <p className="text-xs mt-1">Priorité: {p.priority}</p>
              <select className="input mt-2" value={p.status} onChange={(e) => togglePlanStatus(i, e.target.value)}>
                <option>à faire</option><option>en cours</option><option>terminé</option>
              </select>
            </div>
          ))}
        </article>

        <article className="card space-y-3">
          <h2 className="text-xl font-semibold">Checklist prévention</h2>
          <p className="text-sm text-slate-600">Progression prévention : {checklistProgress}%</p>
          {checklist.map((c, i) => (
            <label key={i} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={c.checked} onChange={() => toggleChecklist(i)} /> {c.label}</label>
          ))}
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="font-semibold">Score prévention : {score} / 100 ({scoreBadge})</p>
            <p className="text-xs text-slate-600">Ce score reflète uniquement certains facteurs de prévention renseignés dans le formulaire.</p>
          </div>
        </article>
      </section>

      <section className="card">
        <h2 className="text-xl font-semibold mb-2">Évolution de mon risque</h2>
        {riskSeries.length === 0 ? (
          <p className="text-slate-500">Effectuez une première analyse pour suivre l’évolution de votre risque.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={riskSeries}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="probability" stroke="#0f766e" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </section>

      <section className="card">
        <h2 className="text-xl font-semibold mb-3">Comprendre mes facteurs</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
          {[
            ['IMC', 'Indicateur poids/taille.', 'Un IMC élevé peut augmenter le risque.', 'Adopter une alimentation équilibrée et bouger régulièrement.'],
            ['Hypertension', 'Pression artérielle élevée.', 'Souvent associée au risque cardio-métabolique.', 'Suivi tensionnel et hygiène de vie.'],
            ['Cholestérol', 'Graisses circulantes dans le sang.', 'Un niveau élevé peut être défavorable.', 'Réduire les graisses saturées et suivre ses bilans.'],
            ['Activité physique', 'Niveau d’activité hebdomadaire.', 'Protège le métabolisme.', 'Bouger plus régulièrement.'],
            ['Tabagisme', 'Consommation de tabac.', 'Peut aggraver le risque global.', 'Réduction progressive et accompagnement.'],
            ['Fruits et légumes', 'Qualité de l’alimentation.', 'Une alimentation pauvre augmente le risque.', 'Augmenter les portions quotidiennes.'],
            ['Santé générale', 'Perception de l’état global.', 'Corrélée à plusieurs facteurs de risque.', 'Suivi préventif régulier.'],
            ['Difficulté à marcher', 'Limitation fonctionnelle.', 'Peut réduire l’activité physique.', 'Activité adaptée et avis pro.'],
            ['Âge', 'Tranche d’âge.', 'Le risque augmente avec l’âge.', 'Renforcer la prévention au fil du temps.'],
            ['Accès aux soins', 'Facilité de suivi médical.', 'Un suivi insuffisant retarde la prévention.', 'Maintenir des bilans réguliers.'],
          ].map((f) => (
            <article key={f[0]} className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-800 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:shadow-none dark:hover:border-teal-700/60">
              <h3 className="mb-3 text-lg font-bold text-slate-900 dark:text-slate-100">{f[0]}</h3>
              <div className="space-y-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                <p><strong className="font-semibold text-slate-800 dark:text-slate-200">C’est quoi </strong> {f[1]}</p>
                <p><strong className="font-semibold text-slate-800 dark:text-slate-200">Pourquoi c’est important </strong> {f[2]}</p>
                <p><strong className="font-semibold text-slate-800 dark:text-slate-200">Que puis-je améliorer </strong> {f[3]}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <HistoryTable rows={history} isPatient onView={setSelectedRow} />

      {selectedRow && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900 dark:border dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Détails de mon analyse</h3>
              <button className="btn-soft dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700" onClick={() => setSelectedRow(null)}>Fermer</button>
            </div>
            <div className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
              <p><strong>Date :</strong> {new Date(selectedRow.created_at || selectedRow.date).toLocaleString()}</p>
              <p><strong>Nom :</strong> {selectedRow.full_name || [selectedRow.first_name, selectedRow.last_name].filter(Boolean).join(' ') || patientName}</p>
              <p><strong>Risque :</strong> {selectedRow.risk_label || selectedRow.risk || '—'}</p>
              <p><strong>Probabilité :</strong> {typeof selectedRow.probability === 'number' ? (selectedRow.probability > 1 ? `${selectedRow.probability.toFixed(2)}%` : `${(selectedRow.probability * 100).toFixed(2)}%`) : '—'}</p>
              <p><strong>IMC :</strong> {selectedRow.bmi ?? selectedRow.BMI ?? '—'}</p>
              <p><strong>Glycémie :</strong> {selectedRow.glucose ?? '—'}</p>
              <p><strong>Facteurs principaux :</strong> {Array.isArray(selectedRow.main_factors) ? selectedRow.main_factors.join(', ') : '—'}</p>
              <p><strong>Recommandations :</strong> {selectedRow.recommendations || selectedRow.recommendation || '—'}</p>
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-slate-700 dark:border-sky-800 dark:bg-slate-800 dark:text-slate-200">Cette analyse est informative et ne remplace pas un diagnostic médical.</div>
            </div>
          </div>
        </div>
      )}

      <footer className="text-center text-xs text-slate-500 pb-3">DiaPredict AI est un outil d’aide à la prévention. Il ne remplace pas une consultation médicale.</footer>
    </main>
  )
}

