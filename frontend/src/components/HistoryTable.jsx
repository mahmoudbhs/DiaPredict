export default function HistoryTable({ rows = [], isPatient = false, onView }) {
  const showIdentity = rows.some((r) => (r.full_name && String(r.full_name).trim()) || (r.first_name || r.last_name))

  return (
    <section className="card">
      <h2 className="text-xl font-semibold">{isPatient ? 'Mon historique' : 'Historique global des analyses'}</h2>
      <div className="overflow-auto mt-3">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">Date</th>
              {showIdentity && <th>Patient</th>}
              <th>Risque</th>
              <th>Probabilité</th>
              <th>IMC</th>
              <th>Glycémie</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={showIdentity ? 7 : 6} className="py-5 text-slate-500">Aucune analyse enregistrée. Effectuez une première prédiction.</td>
              </tr>
            )}
            {rows.map((r, idx) => (
              <tr key={r.id || idx} className="border-b">
                <td className="py-2">{new Date(r.created_at || r.date).toLocaleString()}</td>
                {showIdentity && <td>{r.full_name || [r.first_name, r.last_name].filter(Boolean).join(' ') || '—'}</td>}
                <td>{r.risk_label || r.risk}</td>
                <td>{typeof r.probability === 'number' ? (r.probability > 1 ? `${r.probability.toFixed(2)}%` : `${(r.probability * 100).toFixed(2)}%`) : '—'}</td>
                <td>{r.bmi ?? r.BMI ?? '—'}</td>
                <td>{r.glucose ?? '—'}</td>
                <td><button type="button" className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700" onClick={() => onView?.(r)}>Voir détails</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
