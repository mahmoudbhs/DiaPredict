import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminPatients() {
  const navigate = useNavigate()

  const patients = useMemo(() => {
    const accountsRaw = localStorage.getItem('accounts_store')
    const accounts = accountsRaw ? JSON.parse(accountsRaw) : []
    const patientAccounts = accounts.filter((a) => a.role === 'patient')

    return patientAccounts.map((p) => {
      const key = `history_${p.email}`
      const histRaw = localStorage.getItem(key)
      const hist = histRaw ? JSON.parse(histRaw) : []
      const last = hist[0]
      return { email: p.email, name: p.name || 'Patient', analyses: hist.length, lastRisk: last.risk || last.risk_label || 'â€”', lastProbability: typeof last.probability === 'number' ? (last.probability > 1 ? `${last.probability.toFixed(2)}%` : `${(last.probability * 100).toFixed(2)}%`) : 'â€”',
      }
    })
  }, [])

  const logout = () => {
    localStorage.removeItem('currentUser')
    localStorage.removeItem('auth_token')
    navigate('/')
  }

  return (
    <main className="max-w-7xl mx-auto p-4 md:p-8">
      <div className="flex flex-col lg:flex-row gap-5">
        <AdminSidebar onLogout={logout} />
        <section className="flex-1 space-y-5">
          <header className="card">
            <h1 className="text-3xl font-bold text-teal-900">Admin / Patients</h1>
            <p className="text-slate-600 mt-1">Gestion et suivi de la liste des patients.</p>
          </header>

          <section className="card">
            <h2 className="text-xl font-semibold mb-3">Liste des patients</h2>
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left border-b">
                    <th className="py-2">Nom</th>
                    <th>Email</th>
                    <th>Analyses</th>
                    <th>Dernier risque</th>
                    <th>DerniÃ¨re probabilitÃ©</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.length === 0 && <tr><td colSpan={5} className="py-4 text-slate-500">Aucun patient inscrit pour le moment.</td></tr>}
                  {patients.map((p) => (
                    <tr key={p.email} className="border-b">
                      <td className="py-2">{p.name}</td>
                      <td>{p.email}</td>
                      <td>{p.analyses}</td>
                      <td>{p.lastRisk}</td>
                      <td>{p.lastProbability}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </section>
      </div>
    </main>
  )
}
