import { BmiScatter, RatesBar, RiskPie } from './Charts'

export default function ChartsSection({ stats, rates }) {
  return (
    <>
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
        <h2 className="text-xl font-semibold mb-3">Taux de diabète par profils</h2>
        <div className="grid lg:grid-cols-3 gap-4">
          <article className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="font-semibold mb-2">Par âge</h3><RatesBar title="" data={rates.age_rate} /></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="font-semibold mb-2">Par IMC</h3><RatesBar title="" data={rates.bmi_rate} /></article>
          <article className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="font-semibold mb-2">Par activité physique</h3><RatesBar title="" data={rates.physical_activity_rate} /></article>
        </div>
      </section>
    </>
  )
}
