# 🌿 Smart Campus — Monitoring Énergétique

Application web de monitoring énergétique pour le bâtiment Informatique de l'IUT de La Rochelle.  
Stack : **API Platform** (Symfony) + **React** (Vite) + **MariaDB** — orchestrée via **Docker Compose**.

---

## Table des matières

- [Prérequis](#prérequis)
- [Démarrage rapide](#démarrage-rapide)
- [Services de la stack](#services-de-la-stack)
- [Architecture du projet](#architecture-du-projet)
  - [Entités](#entités)
  - [Backend — sae4api](#backend--sae4api)
  - [Frontend — sae4app](#frontend--sae4app)
  - [Endpoints API](#endpoints-api)
  - [Routes React](#routes-react)
- [Flux de données](#flux-de-données)
- [Organisation Git](#organisation-git)
  - [Convention de branches](#convention-de-branches)
  - [Conventions de commit](#conventions-de-commit)
  - [Merge Requests](#merge-requests)

---

## Prérequis

- **Docker** 20.20+ et **Docker Compose** (Docker Desktop couvre les deux)
- Un éditeur/IDE (PHPStorm recommandé — licence gratuite avec email étudiant)
- Un terminal
- Optionnel : une [clé SSH](https://forge.iut-larochelle.fr/help/ssh/index#generate-an-ssh-key-pair) configurée sur [votre compte GitLab](https://forge.iut-larochelle.fr/help/ssh/index#add-an-ssh-key-to-your-gitlab-account)

---

## Démarrage rapide

### 1. Forker et cloner

Un seul membre de l'équipe fork le dépôt modèle dans le groupe GitLab de l'équipe, puis le clone :

```bash
git clone git@forge.iut-larochelle.fr:<groupe>/<projet>.git
cd <projet>
```

> Vous pouvez supprimer le lien de fork dans **Settings > General > Advanced > Remove fork relationship**.

### 2. Démarrer la stack

```bash
docker compose up --build
```

Vérifier l'état des services :

```bash
docker compose ps
```

### 3. Initialiser le backend (API Platform)

```bash
docker compose exec sae4api sh
cd /sae4api
composer install
```

Vérification : [http://localhost:8000](http://localhost:8000)

### 4. Initialiser le frontend (React)

```bash
docker compose exec sae4app sh
npm install
```

Vérification : [http://localhost:5173](http://localhost:5173)

### 5. Partager le projet

Après vérification, commit et push. Déclarer tous les membres avec le rôle **Developer** dans GitLab. Chaque membre clone et lance `docker compose up --build`.

---

## Services de la stack

```
.
├── build/
│   ├── database/       ← MariaDB 10.10.2 (registry IUT)
│   ├── nginx/          ← Nginx 1.28 (registry IUT)
│   ├── sae4api/        ← PHP / API Platform
│   └── sae4app/        ← Node / React Vite
├── sae4api/            ← Code source backend
├── sae4app/            ← Code source frontend
├── .env                ← Variables d'environnement (Linux uniquement)
├── .gitignore
├── .gitlab-ci.yml
├── compose.yml
└── README.md
```

**Note `.env` :** Les variables ne sont à définir que sous Linux (UID/GID). Elles sont commentées par défaut.

```env
USER_NAME=jmalki
USER_ID=1000
GROUP_NAME=jmalki
GROUP_ID=1000
```

---

## Architecture du projet

### Entités

```
Batiment  1──N  Etage  1──N  Salle  1──N  SystemeAcquisition
                                │
                        ┌───────┼───────┐
                        ▼       ▼       ▼
                     Alerte  Demande  Donnees

SeuilsSalle → seuils globaux ou par salle
User → authentification CM
```

| Entité | Attributs clés |
|--------|---------------|
| **Batiment** | `nom_batiment`, `nombre_etage`, `nombre_salle`, `adresse`, `ville`, `codePostal`, `etages: Collection<Etage>` |
| **Etage** | `numero_etage`, `nombre_salle`, `batiment: Batiment`, `salles: Collection<Salle>` |
| **Salle** | `nomSalle`, `nombreFenetre`, `exposition`, `dbname`, `etage: Etage`, `systemesAcquisition`, `demandes`, `alertes` |
| **SystemeAcquisition** | `nomSa`, `etat`, `date_creation`, `salle: Salle`, `demandes` |
| **Donnees** | `nom`, `valeur`, `dateCapture`, `description`, `salle: Salle`, `systemeAcquisition: SA` |
| **Alerte** | `nomCapteur`, `valeur: float`, `criticite`, `dateCapture`, `tendance`, `salle: Salle` |
| **SeuilsSalle** | `temperatureOptimaleMin/Max`, `humiditeOptimaleMin/Max`, `co2OptimalMin/Max` |
| **Demande** | `typeDemande`, `dateDemande`, `statut`, `salle: Salle`, `systemeAcquisition: SA` |
| **User** | `email`, `roles`, `password`, `nom`, `prenom`, `createdAt`, `updatedAt`, `resetToken`, `resetTokenExpiresAt` |

---

### Backend — `sae4api/`

```
sae4api/src/
├── Controller/
│   ├── AuthController.php                ← login, logout, forgot-password
│   ├── DashboardController.php           ← stats globales CM
│   └── MeteoController.php               ← proxy API météo externe
│
├── Entity/
│   ├── Batiment.php
│   ├── Etage.php
│   ├── Salle.php
│   ├── SystemeAcquisition.php
│   ├── Donnees.php
│   ├── Alerte.php
│   ├── SeuilsSalle.php
│   ├── Demande.php
│   └── User.php
│
├── Repository/
│   ├── BatimentRepository.php
│   ├── EtageRepository.php
│   ├── SalleRepository.php
│   ├── SystemeAcquisitionRepository.php
│   ├── DonneesRepository.php
│   ├── AlerteRepository.php
│   ├── SeuilsSalleRepository.php
│   ├── DemandeRepository.php
│   └── UserRepository.php
│
├── Service/
│   ├── AlerteService.php                 ← Compare Donnees vs SeuilsSalle → crée/met à jour les Alertes
│   ├── CriticiteService.php              ← Calcule criticité (rouge/orange/vert) bidirectionnelle
│   ├── ConseilService.php                ← Génère les conseils adaptés
│   ├── DemandeService.php                ← Création + changement de statut des demandes
│   ├── SeuilsService.php                 ← CRUD SeuilsSalle + validation min < max
│   ├── TendanceService.php               ← Calcule tendance (hausse/baisse/stable)
│   └── MeteoService.php                  ← Appel API météo + cache
│
├── EventHandler/
│   ├── DonneesReceivedHandler.php        ← Réception données SAE → AlerteService
│   └── AlerteResolvedHandler.php         ← Données normales → résolution alerte
│
├── State/
│   ├── Provider/
│   │   ├── AlerteProvider.php            ← Filtrage alertes
│   │   ├── DonneesProvider.php           ← Données temps réel
│   │   ├── SeuilsSalleProvider.php       ← Seuils courants
│   │   └── DemandeProvider.php           ← Demandes filtrées
│   └── Processor/
│       ├── DemandeProcessor.php          ← Validation conseil (usager ou CM)
│       └── SeuilsUpdateProcessor.php     ← Mise à jour seuils + recalcul alertes
│
└── DataFixtures/
    ├── BatimentFixtures.php
    ├── EtageFixtures.php
    ├── SalleFixtures.php
    ├── SystemeAcquisitionFixtures.php
    ├── SeuilsSalleFixtures.php
    ├── DonneesFixtures.php
    ├── AlerteFixtures.php
    ├── DemandeFixtures.php
    └── UserFixtures.php
```

---

### Frontend — `sae4app/`

```
sae4app/src/
├── main.jsx
├── App.jsx
├── index.css                              ← Variables CSS + thème vert
│
├── api/
│   ├── axiosConfig.js                     ← Axios instance (baseURL, JWT interceptor)
│   ├── batimentApi.js                     ← getBatiments(), getEtages(), getSalles()
│   ├── donneesApi.js                      ← getDonnees(salleId)
│   ├── alerteApi.js                       ← getAlertes(filtres)
│   ├── demandeApi.js                      ← getDemandes(), createDemande(), updateDemande()
│   ├── seuilApi.js                        ← getSeuils(), updateSeuil()
│   ├── authApi.js                         ← login(), logout(), forgotPassword()
│   ├── meteoApi.js                        ← getMeteo()
│   └── dashboardApi.js                    ← getResume()
│
├── contexts/
│   ├── AuthContext.jsx                    ← isAuthenticated, user, login(), logout()
│   └── AlerteContext.jsx                  ← alertes, filtres, refreshAlertes()
│
├── hooks/
│   ├── useAlertes.js
│   ├── useDonneesTempsReel.js
│   ├── useDemandes.js
│   ├── useMeteo.js
│   └── useSeuils.js
│
├── components/
│   ├── layout/
│   │   ├── BottomNav.jsx                  ← Nav basse (adaptée selon auth)
│   │   ├── Sidebar.jsx                    ← Drawer hamburger ☰
│   │   ├── Header.jsx                     ← Header + hamburger + titre
│   │   └── ProtectedRoute.jsx             ← Redirection si non CM
│   │
│   ├── alertes/
│   │   ├── AlerteCard.jsx                 ← Carte alerte complète
│   │   ├── AlerteList.jsx                 ← Liste filtrée
│   │   ├── FilterBar.jsx                  ← Filtres (criticité, type, bâtiment, étage, statut, tri)
│   │   ├── TendanceBadge.jsx              ← ↑ hausse / ↓ baisse / → stable
│   │   └── CriticiteBadge.jsx             ← Pastille rouge/orange/vert
│   │
│   ├── demandes/
│   │   ├── DemandeButton.jsx              ← "J'applique le conseil"
│   │   ├── DemandeList.jsx                ← Historique des demandes
│   │   └── DemandeTimeline.jsx            ← Timeline verticale
│   │
│   ├── dashboard/
│   │   ├── SalleSelector.jsx              ← Dropdowns chaînés bâtiment → étage → salle
│   │   ├── GaugeChart.jsx                 ← Jauge demi-circulaire bidirectionnelle
│   │   ├── DonneesTempsReel.jsx           ← 3 jauges (temp, humidité, CO2)
│   │   ├── AlertesCritiquesWidget.jsx     ← Top alertes critiques
│   │   └── MeteoWidget.jsx                ← Météo La Rochelle
│   │
│   ├── seuils/
│   │   ├── SeuilCard.jsx                  ← Carte indicateur + barre visuelle
│   │   ├── SeuilBar.jsx                   ← Barre 🔴🟠🟢🟠🔴 ou 🟢🟠🔴
│   │   └── NumberInput.jsx                ← Champ numérique +/-
│   │
│   └── ui/
│       ├── ConfirmModal.jsx
│       ├── Toast.jsx
│       ├── Loader.jsx
│       └── EmptyState.jsx
│
├── pages/
│   ├── Accueil.jsx                        ← Présentation + CTA "Voir les alertes"
│   ├── AlertesPublic.jsx                  ← Alertes usagers (persistantes)
│   ├── Login.jsx                          ← Connexion CM
│   ├── Dashboard.jsx                      ← Dashboard CM
│   ├── CmAlertes.jsx                      ← Alertes CM (résolues disparaissent)
│   └── Seuils.jsx                         ← Paramétrage seuils
│
└── utils/
    ├── criticiteUtils.js
    ├── tendanceUtils.js
    └── dateUtils.js
```

---

### Endpoints API

| Méthode | Route | Description | Accès |
|---------|-------|-------------|-------|
| `GET` | `/api/batiments` | Liste des bâtiments | Public |
| `GET` | `/api/batiments/{id}/etages` | Étages d'un bâtiment | Public |
| `GET` | `/api/etages/{id}/salles` | Salles d'un étage | Public |
| `GET` | `/api/salles/{id}` | Détail d'une salle | Public |
| `GET` | `/api/salles/{id}/donnees` | Données capteurs d'une salle | Public |
| `POST` | `/api/donnees` | Réception données du SAE | Interne |
| `GET` | `/api/alertes` | Alertes filtrées | Public |
| `GET` | `/api/alertes/{id}` | Détail d'une alerte | Public |
| `GET` | `/api/demandes` | Liste des demandes | Public |
| `POST` | `/api/demandes` | Créer une demande (appliquer conseil) | Public |
| `PUT` | `/api/demandes/{id}` | Modifier statut d'une demande | CM |
| `POST` | `/api/login` | Connexion | Public |
| `POST` | `/api/logout` | Déconnexion | CM |
| `POST` | `/api/forgot-password` | Mot de passe oublié | Public |
| `GET` | `/api/cm/resume` | Stats dashboard | CM |
| `GET` | `/api/seuils-salle` | Liste des seuils | CM |
| `PUT` | `/api/seuils-salle/{id}` | Modifier un seuil | CM |
| `GET` | `/api/meteo` | Météo La Rochelle | Public |

---

### Routes React

```jsx
<Routes>
  {/* Publiques */}
  <Route path="/" element={<Accueil />} />
  <Route path="/alertes" element={<AlertesPublic />} />
  <Route path="/login" element={<Login />} />

  {/* CM (protégées) */}
  <Route path="/cm/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
  <Route path="/cm/alertes" element={<ProtectedRoute><CmAlertes /></ProtectedRoute>} />
  <Route path="/cm/seuils" element={<ProtectedRoute><Seuils /></ProtectedRoute>} />
</Routes>
```

**Navigation usager :** Accueil | Alertes  
**Navigation CM :** Dashboard | Alertes | Seuils | Profil

---

## Flux de données

```
Capteurs IoT (SAE)
       │
       ▼  POST /api/donnees
DonneesReceivedHandler
       │
       ├──▶ TendanceService         (hausse / baisse / stable)
       │
       ▼
AlerteService
       ├── SeuilsService            (récupère SeuilsSalle)
       ├── CriticiteService         (rouge / orange / vert)
       └── ConseilService           (génère le conseil adapté)
       │
       ▼
Alerte créée / mise à jour en BDD
       │
       ▼
Frontend (polling GET /api/alertes)
       │
       ▼
Usager ou CM clique "J'applique le conseil"
       │
       ▼  POST /api/demandes
Demande créée (statut: "en_cours")
       │
       ▼  PUT /api/demandes/{id}    (CM uniquement)
Demande traitée (statut: "traitee")
```

---

## Organisation Git

### Convention de branches

Modèle **Gitflow simplifié** :

| Branche | Rôle |
|---------|------|
| `main` | Code stabilisé, déployé. Jamais de push direct. |
| `develop` | Branche de développement principale. |
| `feature/<nom>` | Nouvelle fonctionnalité (ex: `feature/login-page`) |
| `bugfix/<nom>` | Correction de bug sur `develop` (ex: `bugfix/navbar-responsive`) |
| `hotfix/<nom>` | Correction urgente sur `main` (ex: `hotfix/fix-crash-home`) |

```
main ← develop ← feature/ma-feature
                ← bugfix/mon-fix
main ← hotfix/mon-hotfix
```

### Étiquettes (labels)

| Label | Usage |
|-------|-------|
| `feature` | Nouvelle fonctionnalité |
| `bugfix` | Correction de bug |
| `hotfix` | Correction urgente |
| `en cours` | Travail en cours |
| `à review` | Prêt pour relecture |
| `validé` | Approuvé, prêt à merger |

### Conventions de commit

Format : `type(scope): message à l'impératif, en français`

| Type | Usage | Exemple |
|------|-------|---------|
| `feat` | Nouvelle fonctionnalité | `feat(alertes): ajouter le filtre par criticité` |
| `fix` | Correction de bug | `fix(api): gestion réponse vide sur /donnees` |
| `docs` | Documentation | `docs(readme): mise à jour architecture` |
| `style` | CSS, indentation | `style(header): ajuster le padding mobile` |
| `refactor` | Réécriture sans ajout | `refactor(auth): simplifier logique login` |
| `test` | Tests | `test(api): ajouter cas erreur seuils` |
| `chore` | Tâche technique | `chore(deps): mise à jour dépendances npm` |

### Merge Requests

- Créer une MR vers `develop` à la fin de chaque feature/bugfix.
- Décrire clairement le contexte, les changements et les tests effectués.
- Ajouter les labels correspondants.
- Au moins **une relecture** par un autre membre avant le merge.
- Ne jamais merger sa propre MR sans validation.
- Garder les MR courtes et ciblées : une fonctionnalité = une MR.