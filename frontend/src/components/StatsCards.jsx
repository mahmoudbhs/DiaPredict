export default function StatsCards({ stats, history }) {
  const analyses = history.length || 0
  const riskMean = Number(stats.avg_probability || 0)
  const highRisk = history.filter((x) => x.risk_label === 'eleve').length || 0
  const bmiMean = analyses ? (history.reduce((acc, r) => acc + Number(r.bmi || 0), 0) / analyses).toFixed(2) : '—'

  const cards = [
    ['Analyses effectuées', analyses],
    ['Risque moyen', `${riskMean.toFixed(2)} %`],
    ['Cas à risque élevé', highRisk],
    ['IMC moyen', bmiMean],
  ]

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map(([title, value]) => (
        <article key={title} className="card">
          <p className="text-sm text-slate-500">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
        </article>
      ))}
    </section>
  )
}
