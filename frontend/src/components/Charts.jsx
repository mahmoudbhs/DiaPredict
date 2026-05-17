import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, ScatterChart, XAxis, YAxis, Scatter, BarChart, Bar } from 'recharts'

const COLORS = ['#14b8a6', '#f59e0b', '#ef4444']

export function RiskPie({ data }) {
  const points = [
    { name: 'Faible', value: data.faible || 0 },
    { name: 'Moyen', value: data.moyen || 0 },
    { name: 'Élevé', value: data.eleve || 0 },
  ]
  const total = points.reduce((acc, p) => acc + p.value, 0)

  if (total === 0) {
    return <p className="text-sm text-slate-500 mt-3">Aucune analyse enregistrée. Effectuez une première prédiction pour générer les graphiques.</p>
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie data={points} dataKey="value" nameKey="name" outerRadius={85}>
          {points.map((_, i) => (
            <Cell key={i} fill={COLORS[i]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function BmiScatter({ data }) {
  if (!data || data.length === 0) {
    return <p className="text-sm text-slate-500 mt-3">Aucune analyse enregistrée. Effectuez une première prédiction pour générer les graphiques.</p>
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <ScatterChart>
        <XAxis dataKey="bmi" name="IMC" />
        <YAxis dataKey="probability" name="Risque (%)" />
        <Tooltip />
        <Scatter data={data || []} fill="#0f172a" />
      </ScatterChart>
    </ResponsiveContainer>
  )
}

export function RatesBar({ title, data }) {
  const prepared = (data || []).map((d) => ({ bucket: d.bucket, rate: Number((d.diabetes_rate || 0) * 100).toFixed(2),
  }))

  if (prepared.length === 0) {
    return (
      <div className="h-[240px] flex items-center justify-center text-center px-4">
        <p className="text-sm text-slate-500">Données indisponibles. Connectez cette section aux statistiques du dataset.</p>
      </div>
    )
  }

  return (
    <div>
      {title ? <h3 className="font-semibold mb-2">{title}</h3> : null}
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={prepared}>
          <XAxis dataKey="bucket" hide />
          <YAxis />
          <Tooltip />
          <Bar dataKey="rate" fill="#0f766e" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
