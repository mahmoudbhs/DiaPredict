import { useNavigate } from 'react-router-dom'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminSettings() {
  const navigate = useNavigate()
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
          <header className="card"><h1 className="text-3xl font-bold text-teal-900">ParamÃ¨tres</h1></header>
          <section className="card">
            <p className="text-slate-700">Cette section peut hÃ©berger la configuration de la plateforme (rÃ¨gles, seuils, textes dâ€™information, etc.).</p>
          </section>
        </section>
      </div>
    </main>
  )
}
