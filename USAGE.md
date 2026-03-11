# Guide d'utilisation - ImmoBase

Ce guide explique comment utiliser les différentes fonctionnalités de la plateforme ImmoBase.

## Profils d'utilisateurs

### Client (Acheteur/Loueur)

Le client peut consulter les annonces immobilières publiées par les agents.

1. **Accueil** : Consultez la liste des biens disponibles.
2. **Recherche** : Parcourez les annonces publiées (is_published = true).

### Agent Immobilier

L'agent peut gérer ses propres annonces et contrôler leur visibilité.

1. **Espace Agent** : Accédez à "Mes Biens" via la barre de navigation.
2. **Ajouter un bien** : Cliquez sur "+ Ajouter un bien" pour ouvrir le formulaire.
3. **Gérer la visibilité** :
   - **Publier** : Rend l'annonce visible par tous les clients sur la page d'accueil.
   - **Dépulier** : Ramène l'annonce en mode brouillon (visible uniquement par vous).
4. **Modifier** : Cliquez sur "Modifier" pour mettre à jour les informations d'un bien existant.

---

## Utilisation de l'API (FastAPI)

Le serveur backend propose une interface interactive pour tester les endpoints.

1. Lancez le serveur (`uvicorn main:app --reload`).
2. Ouvrez votre navigateur sur : (http://localhost:8000/docs).
3. Utilisez le bouton **Authorize** avec votre jeton JWT Supabase pour tester les routes protégées.

---

## Exportation des données

Pour extraire les données des annonces publiées :

1. Assurez-vous d'être dans le dossier `scripts`.
2. Activez votre environnement virtuel.
3. Lancez la commande : `python export_data.py`.
4. Un fichier `properties_export.csv` sera généré à la racine du dossier scripts.

---

## Authentification

1. **Inscription** : Choisissez bien votre rôle (Agent ou Client) lors de la création du compte.
2. **Connexion** : Utilisez vos identifiants pour accéder aux fonctionnalités spécifiques à votre rôle.
