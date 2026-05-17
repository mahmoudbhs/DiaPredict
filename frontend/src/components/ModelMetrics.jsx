import { useMemo } from 'react'

const tone = (v) => {
  const n = Number(v || 0)
  if (n >= 0.75) return 'bg-emerald-100 text-emerald-800'
  if (n >= 0.5) return 'bg-amber-100 text-amber-800'
  return 'bg-rose-100 text-rose-800'
}

export default function ModelMetrics({ report }) {
  const confusion = report.confusion_matrix.matrix || []
  const falsePositives = confusion?.[0]?.[1] ?? '—'
  const falseNegatives = confusion?.[1]?.[0] ?? '—'
  const items = useMemo(() => ([
    ['Accuracy', report.metrics.accuracy],
    ['Precision', report.metrics.precision],
    ['Recall', report.metrics.recall],
    ['F1-score', report.metrics.f1],
    ['Faux positifs', falsePositives],
    ['Faux négatifs', falseNegatives],
  ]), [report, falsePositives, falseNegatives])

  return (
    <section className="card space-y-3">
      <h2 className="text-xl font-semibold">Évaluation du modèle IA</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map(([k, v]) => (
          <article key={k} className="rounded-xl border border-slate-200 p-3">
            <p className="text-xs text-slate-500">{k}</p>
            {typeof v === 'number' ? (
              <p className={`text-lg font-bold inline-block mt-1 px-2 py-0.5 rounded ${tone(v)}`}>{v.toFixed(4)}</p>
            ) : (
              <p className="text-lg font-bold mt-1">{v ?? '—'}</p>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
