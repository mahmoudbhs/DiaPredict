import { useMemo, useState } from 'react'

const initial = {
  firstName: '',
  lastName: '',
  realAge: 44,
  sex: 0,
  heightCm: 168,
  weightKg: 77,
  HighBP: 0,
  HighChol: 0,
  CholCheck: 1,
  Smoker: 0,
  Stroke: 0,
  HeartDiseaseorAttack: 0,
  PhysActivity: 1,
  Fruits: 1,
  Veggies: 1,
  HvyAlcoholConsump: 0,
  AnyHealthcare: 1,
  NoDocbcCost: 0,
  GenHlth: 3,
  MentHlth: 2,
  PhysHlth: 2,
  DiffWalk: 0,
  Education: 4,
  Income: 4,
  glucose: 115,
  family_history: 0,
}

const yesNoOptions = [
  { label: 'Non', value: 0 },
  { label: 'Oui', value: 1 },
]

function mapRealAgeToCdcAge(age) {
  if (age <= 24) return 1
  if (age <= 29) return 2
  if (age <= 34) return 3
  if (age <= 39) return 4
  if (age <= 44) return 5
  if (age <= 49) return 6
  if (age <= 54) return 7
  if (age <= 59) return 8
  if (age <= 64) return 9
  if (age <= 69) return 10
  if (age <= 74) return 11
  if (age <= 79) return 12
  return 13
}

function computeBmi(heightCm, weightKg) {
  const h = Number(heightCm) / 100
  const w = Number(weightKg)
  if (!h || !w || h <= 0 || w <= 0) return 0
  return w / (h * h)
}

function bmiCategory(bmi) {
  if (bmi < 25) return 'IMC normal'
  if (bmi < 30) return 'Surpoids'
  return 'Obésité'
}

function Field({ label, hint, error, children, className = '', labelClassName = '' }) {
  return (
    <label className={`field min-w-0 ${className}`}>
      <span className={`font-medium leading-snug text-slate-700 dark:text-slate-200 ${labelClassName}`}>{label}</span>
      {children}
      {hint && <span className="text-xs text-slate-500 dark:text-slate-400">{hint}</span>}
      {error && <span className="text-xs text-rose-700 dark:text-rose-300">{error}</span>}
    </label>
  )
}

function Section({ title, description, children }) {
  return (
    <article className="rounded-2xl border border-sky-100 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 md:p-5 shadow-sm transition hover:shadow-md">
      <h3 className="text-lg font-semibold text-cyan-900 dark:text-cyan-300">{title}</h3>
      {description && <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{description}</p>}
      <div className="mt-4">{children}</div>
    </article>
  )
}

export default function HealthForm({ onSubmit, loading }) {
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const bmi = useMemo(() => computeBmi(form.heightCm, form.weightKg), [form.heightCm, form.weightKg])

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const validate = () => {
    const next = {}
    const age = Number(form.realAge)
    const height = Number(form.heightCm)
    const weight = Number(form.weightKg)
    const glucose = Number(form.glucose)
    const ment = Number(form.MentHlth)
    const phys = Number(form.PhysHlth)

    if (!Number.isFinite(age) || age < 18 || age > 100) next.realAge = 'Âge requis entre 18 et 100 ans.'
    if (!Number.isFinite(height) || height < 120 || height > 230) next.heightCm = 'Taille réaliste requise (120 à 230 cm).'
    if (!Number.isFinite(weight) || weight < 30 || weight > 250) next.weightKg = 'Poids réaliste requis (30 à 250 kg).'
    if (!Number.isFinite(glucose) || glucose <= 0) next.glucose = 'La glycémie doit être positive.'
    if (!Number.isFinite(ment) || ment < 0 || ment > 30) next.MentHlth = 'Valeur requise entre 0 et 30.'
    if (!Number.isFinite(phys) || phys < 0 || phys > 30) next.PhysHlth = 'Valeur requise entre 0 et 30.'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const cdcAge = mapRealAgeToCdcAge(Number(form.realAge))
    const payload = {
      HighBP: Number(form.HighBP),
      HighChol: Number(form.HighChol),
      CholCheck: Number(form.CholCheck),
      BMI: Number(bmi.toFixed(1)),
      Smoker: Number(form.Smoker),
      Stroke: Number(form.Stroke),
      HeartDiseaseorAttack: Number(form.HeartDiseaseorAttack),
      PhysActivity: Number(form.PhysActivity),
      Fruits: Number(form.Fruits),
      Veggies: Number(form.Veggies),
      HvyAlcoholConsump: Number(form.HvyAlcoholConsump),
      AnyHealthcare: Number(form.AnyHealthcare),
      NoDocbcCost: Number(form.NoDocbcCost),
      GenHlth: Number(form.GenHlth),
      MentHlth: Number(form.MentHlth),
      PhysHlth: Number(form.PhysHlth),
      DiffWalk: Number(form.DiffWalk),
      Sex: Number(form.sex),
      Age: cdcAge,
      Education: Number(form.Education),
      Income: Number(form.Income),
      age: Number(form.realAge),
      bmi: Number(bmi.toFixed(1)),
      hypertension: Number(form.HighBP),
      glucose: Number(form.glucose),
      physical_activity: Number(form.PhysActivity) === 1 ? 4 : 1,
      family_history: Number(form.family_history),
    }

    onSubmit(payload, { firstName: form.firstName.trim() || '', lastName: form.lastName.trim() || '' })
  }

  return (
    <form className="card space-y-5" onSubmit={submit}>
      <header>
        <h2 className="text-2xl font-bold text-cyan-900 dark:text-cyan-300">Évaluez votre risque de diabète</h2>
        <p className="text-slate-600 dark:text-slate-300 mt-1">
          Remplissez ce formulaire santé afin d’obtenir une estimation personnalisée de votre risque de diabète.
        </p>
        <div className="mt-3 alert-info">
          Cette prédiction est informative et ne remplace pas un diagnostic médical. Consultez un professionnel de santé en cas de doute.
        </div>
      </header>

      <Section title="Profil utilisateur" description="Le prénom et le nom servent uniquement à personnaliser votre espace utilisateur.">
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3">
          <Field label="Prénom"><input className="input" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} placeholder="Ex: Sarah" /></Field>
          <Field label="Nom"><input className="input" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} placeholder="Ex: Dupont" /></Field>
          <Field label="Âge" error={errors.realAge}><input className="input" type="number" min="18" max="100" value={form.realAge} onChange={(e) => update('realAge', e.target.value)} required /></Field>
          <Field label="Sexe"><select className="input" value={form.sex} onChange={(e) => update('sex', e.target.value)}><option value={0}>Femme</option><option value={1}>Homme</option></select></Field>
        </div>
      </Section>

      <Section title="Mesures physiques" description="L’IMC est calculé automatiquement à partir de votre taille et de votre poids.">
        <div className="grid md:grid-cols-3 gap-3">
          <Field label="Taille (cm)" error={errors.heightCm}><input className="input" type="number" min="120" max="230" value={form.heightCm} onChange={(e) => update('heightCm', e.target.value)} required /></Field>
          <Field label="Poids (kg)" error={errors.weightKg}><input className="input" type="number" min="30" max="250" value={form.weightKg} onChange={(e) => update('weightKg', e.target.value)} required /></Field>
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2">
            <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">IMC calculé automatiquement</p>
            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">{bmi ? bmi.toFixed(1) : '—'}</p>
            <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">{bmi ? bmiCategory(bmi) : 'Renseignez taille et poids.'}</p>
          </div>
        </div>
      </Section>

      <Section title="Indicateurs médicaux">
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
          <Field label="Glycémie estimée (mg/dL)" error={errors.glucose} labelClassName="min-h-[3.5rem]">
            <input className="input" type="number" min="1" value={form.glucose} onChange={(e) => update('glucose', e.target.value)} required />
          </Field>
          <Field label="Hypertension" labelClassName="min-h-[3.5rem]"><select className="input h-12" value={form.HighBP} onChange={(e) => update('HighBP', e.target.value)}>{yesNoOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
          <Field label="Cholestérol élevé" labelClassName="min-h-[3.5rem]"><select className="input h-12" value={form.HighChol} onChange={(e) => update('HighChol', e.target.value)}>{yesNoOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
        </div>
        <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
          Exemple : une glycémie à jeun normale est généralement inférieure à 100 mg/dL.
        </p>
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
          <Field label="Vérification du cholestérol" labelClassName="min-h-[3.5rem]"><select className="input h-12" value={form.CholCheck} onChange={(e) => update('CholCheck', e.target.value)}>{yesNoOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
          <Field label="Antécédent AVC" labelClassName="min-h-[3.5rem]"><select className="input h-12" value={form.Stroke} onChange={(e) => update('Stroke', e.target.value)}>{yesNoOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
          <Field label="Maladie cardiaque ou attaque" labelClassName="min-h-[3.5rem]"><select className="input h-12" value={form.HeartDiseaseorAttack} onChange={(e) => update('HeartDiseaseorAttack', e.target.value)}>{yesNoOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
        </div>
      </Section>

      <Section title="État de santé général">
        <div className="grid md:grid-cols-2 xl:grid-cols-4 items-end gap-3">
          <Field label="Santé générale"><select className="input" value={form.GenHlth} onChange={(e) => update('GenHlth', e.target.value)}><option value={1}>Excellent</option><option value={2}>Très bon</option><option value={3}>Bon</option><option value={4}>Moyen</option><option value={5}>Mauvais</option></select></Field>
          <Field label="Difficulté à marcher"><select className="input" value={form.DiffWalk} onChange={(e) => update('DiffWalk', e.target.value)}>{yesNoOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
          <Field label="Jours de santé mentale fragile" error={errors.MentHlth}><input className="input" type="number" min="0" max="30" value={form.MentHlth} onChange={(e) => update('MentHlth', e.target.value)} required /></Field>
          <Field label="Jours de santé physique fragile" error={errors.PhysHlth}><input className="input" type="number" min="0" max="30" value={form.PhysHlth} onChange={(e) => update('PhysHlth', e.target.value)} required /></Field>
        </div>
      </Section>

      <Section title="Mode de vie" description="Vos habitudes de vie ont un impact direct sur le risque métabolique.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['PhysActivity', 'Activité physique'],
            ['Smoker', 'Fumeur'],
            ['Fruits', 'Consommation de fruits'],
            ['Veggies', 'Consommation de légumes'],
            ['HvyAlcoholConsump', 'Consommation élevée d’alcool'],
          ].map(([key, label]) => (
            <article
              key={key}
              className="flex min-h-[150px] min-w-0 flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60"
            >
              <p className="text-base font-semibold leading-snug text-slate-700 whitespace-normal break-normal dark:text-slate-200">
                {label}
              </p>

              <select
                className="input mt-6 h-12 w-full max-w-[130px]"
                value={form[key]}
                onChange={(e) => update(key, e.target.value)}
              >
                {yesNoOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </article>
          ))}
        </div>
      </Section>

      <Section title="Antécédents et accès aux soins">
        <div className="grid md:grid-cols-2 xl:grid-cols-3 items-end gap-3">
          <Field label="Antécédents familiaux de diabète"><select className="input" value={form.family_history} onChange={(e) => update('family_history', e.target.value)}>{yesNoOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
          <Field label="Couverture santé"><select className="input" value={form.AnyHealthcare} onChange={(e) => update('AnyHealthcare', e.target.value)}>{yesNoOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
          <Field label="Difficulté financière de consultation"><select className="input" value={form.NoDocbcCost} onChange={(e) => update('NoDocbcCost', e.target.value)}>{yesNoOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
        </div>
      </Section>

      <Section title="Niveau socio-éducatif">
        <div className="grid md:grid-cols-2 gap-3">
          <Field label="Niveau d’éducation"><select className="input" value={form.Education} onChange={(e) => update('Education', e.target.value)}><option value={1}>Primaire incomplet</option><option value={2}>Primaire</option><option value={3}>Collège</option><option value={4}>Lycée</option><option value={5}>Université incomplète</option><option value={6}>Diplôme universitaire</option></select></Field>
          <Field label="Niveau de revenu"><select className="input" value={form.Income} onChange={(e) => update('Income', e.target.value)}><option value={1}>Très faible</option><option value={2}>Faible</option><option value={3}>Moyen faible</option><option value={4}>Moyen</option><option value={5}>Moyen élevé</option><option value={6}>Élevé</option><option value={7}>Très élevé</option><option value={8}>Maximum</option></select></Field>
        </div>
      </Section>

      <div className="rounded-xl border border-emerald-200 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-sm text-slate-700 dark:text-slate-200">
        Vos données sont utilisées uniquement pour générer votre prédiction et sécuriser votre historique personnel.
      </div>

      <button className="btn-primary w-full py-3 text-base" type="submit" disabled={loading}>
        {loading ? 'Analyse en cours...' : 'Analyser mon risque'}
      </button>
    </form>
  )
}
