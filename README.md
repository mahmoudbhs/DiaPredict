# Diabetes Risk App (Projet Sante)

Application web de prediction du risque de diabete.

## Stack
- Frontend: React + Tailwind + Recharts
- Backend: FastAPI + SQLite
- ML: Scikit-learn (Random Forest)

## 1) Lancer le backend
```bash
cd backend
python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API: `http://localhost:8000`

## 2) Lancer le frontend
```bash
cd frontend
npm install
npm run dev
```
App: `http://localhost:5173`

## Dataset
- Si `backend/data/diabetes.csv` existe, il est utilise pour l'entrainement.
- Sinon, un dataset synthetique est genere automatiquement.

Colonnes attendues dans `diabetes.csv`:
- `age`
- `bmi`
- `hypertension` (0/1)
- `glucose`
- `physical_activity` (0 a 7)
- `family_history` (0/1)
- `diabetes` (0/1)

## Fonctionnalites couvertes
- Inscription / connexion
- Formulaire sante
- Prediction du risque (`faible`, `moyen`, `eleve`) + probabilite
- Facteurs principaux (importance des features)
- Recommandations preventives
- Graphiques statistiques
- Historique personnel
- Endpoint admin de stats globales (`/dashboard/global`)
