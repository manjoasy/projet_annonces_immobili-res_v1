# ImmoBase - Supabase Real Estate Platform

Ce projet est une plateforme de gestion immobilière moderne utilisant une architecture hybride performante.

## Architecture

- **Frontend** : (App Router), TypeScript, Tailwind CSS.
- **Backend API** : [FastAPI] (Python 3.12).
- **Base de données & Auth** : [Supabase] (PostgreSQL, GoTrue, PostgREST).
- **Automation** : Script Python pour l'exportation de données.

## Modèle de données

### Table `profiles`

Stocke les informations utilisateurs étendues et les rôles.

- `id` : UUID (Clé étrangère vers `auth.users`)
- `role` : `'agent'` (peut créer/modifier) | `'client'` (lecture seule)
- `firstname`, `lastname` : Détails de l'identité.

### Table `properties`

Stocke les annonces immobilières.

- `id` : UUID (Généré par défaut)
- `title`, `description`, `price`, `city` : Détails du bien.
- `agent_id` : UUID (Propriétaire du bien, lié à `profiles`)
- `is_published` : Booléen contrôlant la visibilité sur la page d'accueil.

## Sécurité & Authentification

Le projet utilise une sécurité multiniveau :

1. **Supabase Auth** : Gère la connexion sécurisée côté client.
2. **JWT Authorization** : Le Frontend récupère le jeton de session et l'envoie à FastAPI.
3. **Hybrid Auth Flow** : FastAPI utilise le jeton de l'utilisateur pour agir auprès de Supabase, garantissant que les politiques **RLS (Row Level Security)** sont respectées :
   - Les visiteurs ne voient que les biens publiés.
   - Les agents ne peuvent modifier que leurs propres biens.

## Installation et Lancement

### 1. Configuration Supabase

- Exécutez le script `/supabase/seed.sql` dans votre éditeur SQL Supabase.
- Activez les politiques RLS sur les tables `profiles` et `properties`.

### 2. Variables d'environnement

Créez un fichier `.env.local` à la racine :

```env
NEXT_PUBLIC_SUPABASE_URL=votre_url_supabase
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=votre_cle_anon
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Lancer le Backend (FastAPI)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### 4. Lancer le Frontend (Next.js)

```bash
npm install
npm run dev
```

### 5. Script d'Exportation

```bash
cd scripts
# Utilisez l'environnement virtuel créé précédemment ou un nouveau
python export_data.py
```
