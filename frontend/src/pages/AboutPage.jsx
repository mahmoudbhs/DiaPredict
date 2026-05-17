import { Link } from 'react-router-dom'

const values = [
  {
    title: 'Prévention avant tout',
    text: 'Nous aidons à détecter les signaux de risque tôt pour encourager une meilleure hygiène de vie.',
  },
  {
    title: 'Explications simples',
    text: 'Les résultats sont présentés de façon claire pour être compris sans jargon médical complexe.',
  },
  {
    title: 'Données protégées',
    text: 'Les informations de santé restent liées à votre compte personnel sécurisé.',
  },
]

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <section className="rounded-3xl border border-slate-200 bg-white/85 p-6 shadow-lg backdrop-blur md:p-10 dark:border-slate-800 dark:bg-slate-900/85">
        <p className="mb-3 inline-flex rounded-full bg-teal-500/10 px-4 py-1 text-sm font-semibold text-teal-700 dark:text-teal-300">
          À propos de DiabPredict
        </p>
        <h1 className="text-3xl font-bold text-slate-900 md:text-5xl dark:text-slate-100">
          Une application pensée pour la prévention du diabète
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600 md:text-lg dark:text-slate-300">
          DiabPredict combine un formulaire santé structuré et un modèle d&apos;intelligence artificielle pour fournir
          une estimation du risque de diabète. L&apos;objectif est d&apos;aider chaque utilisateur à mieux comprendre ses
          facteurs de risque et à agir plus tôt.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/register" className="btn-primary rounded-xl px-5 py-3">
            Créer un compte
          </Link>
          <Link to="/prediction" className="btn-soft rounded-xl px-5 py-3">
            Faire une prédiction
          </Link>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {values.map((item) => (
          <article
            key={item.title}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.text}</p>
          </article>
        ))}
      </section>
    </main>
  )
}
