import { useMemo } from 'react'

function explainFactor(factor) {
  const map = { HighBP: 'Une tension artérielle élevée augmente le risque métabolique.', BMI: 'Un IMC élevé peut augmenter la résistance à l’insuline.', GenHlth: 'Une santé générale perçue comme fragile est associée à un risque plus élevé.', Age: 'Le risque augmente généralement avec l’âge.', HighChol: 'Un cholestérol élevé peut refléter un profil cardio-métabolique défavorable.', PhysActivity: 'Une activité physique insuffisante est un facteur de risque important.', glucose: 'Une glycémie élevée est un indicateur de risque majeur.',
  }
  return map[factor] || 'Ce facteur peut influencer votre risque global selon votre profil.'
}

function riskText(label) {
  if (label === 'faible') return 'faible'
  if (label === 'moyen') return 'moyen'
  return 'élevé'
}

export default function ResultCard({ result, context, onSave, onReset, canSave = false, saved = false }) {
  const improvementTips = useMemo(() => {
    if (!context) return []
    const tips = []
    if (Number(context.bmi) >= 30) tips.push('Travailler une réduction progressive de l’IMC avec une alimentation équilibrée et une activité régulière.')
    if (Number(context.hypertension) === 1) tips.push('Surveiller la tension artérielle et faire un suivi médical régulier.')
    if (Number(context.physical_activity) <= 2) tips.push('Augmenter l’activité physique progressivement (marche 30 min, 4 à 5 jours/semaine).')
    if (Number(context.glucose) >= 140) tips.push('Faire un bilan glycémique de contrôle auprès d’un professionnel de santé.')
    if (Number(context.HighChol) === 1) tips.push('Améliorer l’hygiène alimentaire et surveiller le cholestérol dans le temps.')
    if (tips.length === 0) tips.push('Continuez vos bonnes habitudes et un suivi préventif régulier.')
    return tips
  }, [context])

  if (!result) {
    return (
      <article className="card">
        <h2 className="text-xl font-semibold mb-2">Résultat de la prédiction</h2>
        <p className="text-slate-600 dark:text-slate-300">Remplissez le formulaire pour obtenir une estimation personnalisée.</p>
      </article>
    )
  }

  const prob = Number(result.probability || 0)
  const level = riskText(result.risk_label)
  const riskTone = prob < 33 ? 'text-emerald-600 dark:text-emerald-300' : prob < 66 ? 'text-amber-600 dark:text-amber-300' : 'text-rose-600 dark:text-rose-300'

  return (
    <article className="card space-y-4">
      <h2 className="text-xl font-semibold">Résultat de la prédiction</h2>

      <div className="rounded-xl border border-sky-200 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 p-4">
        <p className="text-sm text-slate-700 dark:text-slate-200">Score de risque en pourcentage</p>
        <p className={`text-4xl font-bold mt-1 ${riskTone}`}>{prob.toFixed(2)} %</p>
        <p className="text-sm mt-2 text-slate-700 dark:text-slate-200">
          Niveau de risque : <strong>{level}</strong>
        </p>
        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-3">
          <div className="h-full bg-teal-600 transition-all duration-700" style={{ width: `${Math.max(0, Math.min(prob, 100))}%` }} />
        </div>
      </div>

      <div>
        <p className="font-semibold">Principaux facteurs qui influencent le score</p>
        <ul className="list-disc pl-5 mt-2 text-sm text-slate-700 dark:text-slate-200 space-y-1">
          {(result.top_factors || []).slice(0, 4).map((factor) => (
            <li key={factor}>
              <strong>{factor} :</strong> {explainFactor(factor)}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="font-semibold">Conseils de prévention personnalisés</p>
        <ul className="list-disc pl-5 mt-2 text-sm text-slate-700 dark:text-slate-200 space-y-1">
          {improvementTips.map((tip, i) => <li key={i}>{tip}</li>)}
        </ul>
      </div>

      <p className="text-sm"><strong>Recommandations :</strong> {result.recommendation || '—'}</p>
      {result.ai_analysis && <div className="alert-success"><strong>Analyse finale IA :</strong> {result.ai_analysis}</div>}
      <div className="alert-info">Cette prédiction est informative. Elle ne remplace pas un diagnostic médical.</div>

      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" className="btn-primary w-full" onClick={onSave} disabled={!canSave || saved}>
          {saved ? 'Analyse enregistrée' : 'Enregistrer dans mon historique'}
        </button>
        <button type="button" className="btn-soft w-full" onClick={onReset}>Refaire une prédiction</button>
      </div>
    </article>
  )
}
