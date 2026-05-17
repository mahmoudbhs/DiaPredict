import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('currentUser') || 'null')
  } catch {
    return null
  }
}

export default function HomePage() {
  const [currentUser] = useState(() => getCurrentUser())

  const isConnected = Boolean(currentUser?.email)
  const dashboardPath = useMemo(() => {
    if (!isConnected) return '/login'
    return currentUser?.role === 'admin' ? '/admin' : '/dashboard'
  }, [currentUser, isConnected])

  return (
    <main className="min-h-screen">
      <section id="accueil" className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-16 grid lg:grid-cols-2 gap-8 items-center">
        <article className="space-y-5">
          <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-700">
            Prévention intelligente et sécurisée
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-slate-100 leading-tight">
            Prédisez votre risque de diabète en quelques minutes
          </h1>
          <p className="text-slate-700 dark:text-slate-300 text-lg max-w-2xl">
            DiabPredict utilise l’intelligence artificielle pour analyser vos informations de santé et vous fournir une estimation claire de votre risque de diabète.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {!isConnected ? (
              <>
                <Link to="/register" className="btn-primary">Commencer maintenant</Link>
                <Link to="/login" className="btn-soft">Se connecter</Link>
              </>
            ) : (
              <>
                <Link to={dashboardPath} className="btn-primary">Accéder au tableau de bord</Link>
                <Link to="/prediction" className="btn-soft">Faire une prédiction</Link>
              </>
            )}
          </div>
        </article>

        <article className="card bg-gradient-to-br from-cyan-50 to-emerald-50 dark:from-slate-900 dark:to-slate-800 border-cyan-100 dark:border-slate-700">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-white dark:bg-slate-900 p-4 border border-slate-200 dark:border-slate-700">
              <p className="font-semibold text-slate-800 dark:text-slate-200">Fréquence cardiaque</p>
              <p className="text-2xl font-bold text-cyan-700 dark:text-cyan-300 mt-2">72 bpm</p>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 p-4 border border-slate-200 dark:border-slate-700">
              <p className="font-semibold text-slate-800 dark:text-slate-200">Glycémie estimée</p>
              <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-2">Normal</p>
            </div>
            <div className="col-span-2 rounded-xl bg-white dark:bg-slate-900 p-4 border border-slate-200 dark:border-slate-700">
              <p className="font-semibold text-slate-800 dark:text-slate-200 mb-3">Indice de risque</p>
              <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div className="h-3 w-2/5 bg-gradient-to-r from-emerald-500 to-cyan-500" />
              </div>
              <p className="text-slate-600 dark:text-slate-300 mt-2">Visualisez des résultats lisibles pour agir tôt.</p>
            </div>
          </div>
        </article>
      </section>

      <section id="fonctionnalites" className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Pourquoi utiliser DiabPredict </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
          {[
            ['Prédiction rapide', 'Obtenez une estimation en quelques instants après saisie de vos données.'],
            ['Résultats faciles à comprendre', 'Un niveau de risque clair, des facteurs principaux et des conseils utiles.'],
            ['Suivi de l’historique', 'Consultez vos anciennes analyses dans votre espace personnel sécurisé.'],
            ['Conseils de prévention', 'Recevez des recommandations pour améliorer vos habitudes et réduire les risques.'],
          ].map((item) => (
            <article key={item[0]} className="card border-sky-100 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-cyan-800 dark:text-cyan-300">{item[0]}</h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm mt-2">{item[1]}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="apropos" className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <article className="card">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Comment ça marche </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
            {[
              ['1', 'Créer un compte', 'L’utilisateur crée un compte avec une authentification sécurisée.'],
              ['2', 'Se connecter', 'Il se connecte à son espace personnel protégé.'],
              ['3', 'Saisir ses données', 'Il renseigne ses informations de santé dans un formulaire guidé.'],
              ['4', 'Recevoir l’estimation', 'L’application affiche une estimation du risque et des conseils.'],
            ].map((step) => (
              <article key={step[0]} className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-white dark:bg-slate-900">
                <p className="w-8 h-8 rounded-full bg-cyan-700 text-white font-bold flex items-center justify-center">{step[0]}</p>
                <h3 className="font-semibold mt-3 text-slate-900 dark:text-slate-100">{step[1]}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{step[2]}</p>
              </article>
            ))}
          </div>
        </article>
      </section>

      <footer id="contact" className="max-w-7xl mx-auto px-4 md:px-8 py-8 text-sm text-slate-600 dark:text-slate-300"> Contact: mahmoudben90@gmail.com
      </footer>
    </main>
  )
}
