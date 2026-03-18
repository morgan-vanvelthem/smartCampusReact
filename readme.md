<h1>Stack de développement Api-Platform-React-Mariadb de la SAE4</h1>

**Contenu :**

- [Prérequis](#prérequis)
- [Démarrage](#démarrage)
  - [1. Forker le modèle de stack](#1-forker-le-modèle-de-stack)
  - [2. Cloner la stack du projet](#2-cloner-la-stack-du-projet)
  - [3. Démarrer la stack du projet](#3-démarrer-la-stack-du-projet)
- [Initialiser le service Api-Platform `sae4api`](#initialiser-le-service-api-platform-sae4api)
- [Initialiser le service React `sae4app`](#initialiser-le-service-react-sae4app)
- [Partager le projet](#partager-le-projet)
- [Contenu de la docker stack](#contenu-de-la-docker-stack)
  - [fichier .env](#fichier-env)
  - [Fichier .gitignore](#fichier-gitignore)
  - [dossier build](#dossier-build)
    - [database](#database)
    - [nginx](#nginx)
    - [api](#api)
    - [sae4app](#sae4app)


## Prérequis

Sur votre machine Mac, Windows ou Linux :

- Docker 20.20 au moins
- (Docker) Compose  
  (Installer Docker Desktop satisfait ces deux pré-requis)
- Un éditeur de texte ou un IDE
- L'accès à un terminal

De manière optionnelle, mais fortement recommandée :

- Une [clé SSH](https://forge.iut-larochelle.fr/help/ssh/index#generate-an-ssh-key-pair) active sur votre machine
  (perso) et [ajoutée dans votre compte gitlab](https://forge.iut-larochelle.fr/help/ssh/index#add-an-ssh-key-to-your-gitlab-account) :  
  elle vous permettra de ne pas taper votre mot de passe en permanence.
- PHPStorm  
  _Votre email étudiant vous permet de bénéficier d'une licence complète de 12 mois pour tous les produits JetBrains_  
  ...Mais vous pouvez bien sûr utiliser l'IDE de votre choix.

## Démarrage

### 1. Forker le modèle de stack

**UN.E SEUL.E** des développeuses/développeurs de votre équipe va **fork** le présent dépôt, pour en créer un nouveau, 
dans le groupe correspondant à votre équipe :  
_Par exemple pour l'équipe 1 du groupe de TP X1, le groupe est :_ `2024-2025-BUT-INFO2-A-SAE34/K1/K11`

<div align="center" ><img src="stack_sae4_img_fork.png" width=500/></div>

**Remarque** : 
>Il n'est pas nécessaire de conserver le lien avec le modèle de stack, vous pouvez donc aller dans  
> Settings > General > Advanced (dans Gitlab) pour supprimer le "Fork relationship" de votre projet


### 2. Cloner la stack du projet 

Le membre de l'équipe qui a réalisé le fork, doit cloner ce nouveau dépôt sur son poste de travail 

### 3. Démarrer la stack du projet 

Dans un terminal positionné dans le dossier de la stack du projet : 

- démarrer la stack    
```
docker compose up --build
```

- inspecter l'état des services 
```
docker compose ps
```

## Initialiser le service Api-Platform `sae4api`

Un projet Api-Platform, créé via la commande : 
```bash 
composer create-project symfony/skeleton:"6.4.*" sae4api
```
**est déjà disponible dans le dossier sae4api du dépôt**.

Si vous souhaitez ajouter des dépendances : 

- on se connecte au conteneur associé su service `sae4api` 

```bash
docker compose exec sae4api sh
```
- après connexion, on doit être dans `/app`, vérifier 

- installer les dépendances 

```bash
cd /sae4api 
composer install
```

- vérifier l'exécution du service `sae4api` : [http://localhost:8000](http://localhost:8000)


## Initialiser le service React `sae4app`

Un projet react, créé via Vite par défaut est déjà disponible dans le dossier `sae4app` du dépôt.

Si vous souhaitez ajouter des dépendances : 

- on se connecte au conteneur associé su service `sae4app` 

```bash
docker compose exec sae4app sh
```
- après connexion, on doit être dans `/app`, vérifier 

- installer les dépendances 

```bash
npm install <nom-de-la-dépendance> # pour une dépendance de développement
```

- vérifier l'exécution du service `sae4app` : [http://localhost:5173](http://localhost:5173)

**Remarque**       
Si le projet React `sae4app` ne démarre pas, dans ce cas contactez votre Tonton DEV. 

## Partager le projet

À ce stade, les services `sae4api` et `sae4app` sont créés et démarrés, autrement dit fonctionnels, alors : 
- on fait `commit` et `push` pour partager avec les autres membres de l'équipe
- on déclare tout les membres de l'équipe dans le dépôt du projet avec le rôle `Developer` (si ce n'est pas déjà fait :-))
- chaque membre de l'équipe peut alors 
  - cloner ce nouveau dépôt sur son poste de travail 
  - démarrer toute la stack docker du projet 


## Contenu de la docker stack 
```
.
├── .env
├── .gitignore
├── build
│   ├── database
│   │   ├── Dockerfile
│   │   └── myconf.cnf
│   ├── nginx
│   │   ├── Dockerfile
│   │   └── default.conf
│   └── sae4api
│   │   ├── Dockerfile
│   │   └── default.ini
│   └── sae4app
│       └── Dockerfile
├── sae4api
├── sae4app      
└── compose.yml
```

### fichier .env 
Ce fichier déclare des variables d'environnement.    
Ces variables définissent l'utilisateur qui exécute la stack docker.     
On définit les valeurs de ces variables uniquement si on est sous **LINUX**.     
Par défaut, ces variables sont commentées. 

Exemple : 
```
USER_NAME=jmalki
USER_ID=1000
GROUP_NAME=jmalki
GROUP_ID=1000
```

### Fichier .gitignore
Ce fichier déclare tous les artefacts du projet qui ne doivent pas être poussés dans le repository gitlab distant. 

### dossier build 

#### database
On utilise une base de données de type `mariadb-12`.     
L'image docker se trouve dans la registry de l'IUT.    
On ajoute un fichier de configuration.    

Le Dockerfile : 
```
FROM forge-registry.iut-larochelle.fr/mariadb/mariadb-10.10.2
COPY ./build/database/myconf.cnf /etc/mysql/conf.d/.
```

#### nginx 
On utilise un serveur web de type `nginx-1.28`.     
L'image docker se trouve dans la registry de l'IUT.    
On ajoute un fichier de configuration du host qui permet l'accès à notre application.     
Dans le conteneur, on crée le dossier `/app` qui va contenir le code source de notre application.     


#### api 
Projet Api-Platform pour le backend 

#### sae4app
Projet react pour le fontend 





# Organisation Git

## 1. Convention de branches : Gitflow simplifié

Nous utilisons un modèle de branches inspiré de **Gitflow** pour organiser notre travail.

### Branches principales

| Branche | Rôle |
|---------|------|
| `main` | Code **stabilisé et déployé** en production. On ne push jamais directement dessus. |
| `develop` | Branche principale de développement. On y fusionne toutes les features une fois validées. |

### Branches temporaires

| Branche | Rôle | Exemple |
|---------|------|---------|
| `feature/<nom>` | Développement d'une nouvelle fonctionnalité. On y fait également les tests. | `feature/login-page` |
| `bugfix/<nom>` | Correction d'un bug identifié sur `develop`. | `bugfix/navbar-responsive` |
| `hotfix/<nom>` | Correction **rapide** d'un bug directement sur `main` (production). | `hotfix/fix-crash-home` |

### Workflow général

```
main ← develop ← feature/mon-feature
         develop ← bugfix/mon-fix
main ← hotfix/mon-hotfix
```

1. Créer sa branche `feature/` ou `bugfix/` à partir de `develop`.
2. Travailler et commiter dessus.
3. Ouvrir une **Merge Request** vers `develop` une fois terminé.
4. Après review et merge, supprimer la branche.

---

## 2. Étiquettes (Labels) sur les branches

Chaque branche doit être associée à une **étiquette** pour faciliter le suivi et l'organisation du projet. Appliquez les labels correspondants lors de la création de vos Merge Requests :

| Étiquette | Utilisation |
|-----------|-------------|
| `feature` | Nouvelle fonctionnalité en cours de développement |
| `bugfix` | Correction de bug sur `develop` |
| `hotfix` | Correction urgente sur `main` |
| `en cours` | Travail en cours, pas encore prêt pour review |
| `à review` | Prêt à être relu par un autre membre |
| `validé` | Relu et approuvé, prêt à être mergé |

Pensez à **mettre à jour l'étiquette** au fur et à mesure de l'avancement (ex : `en cours` → `à review` → `validé`).

---

## 3. Conventions de commit

Tous les messages de commit doivent suivre le format suivant :

```
type(scope): message
```

### Détail du format

- **`type`** — Nature du changement (voir tableau ci-dessous)
- **`scope`** *(optionnel)* — Partie du projet / fichier concerné (ex : `index.html.twig`, `Repository.php`)
- **`message`** — Description courte, **à l'impératif**, claire et concise. **En français.**

### Types de commit

| Type | Quand l'utiliser | Exemple |
|------|-----------------|---------|
| `feat` | Nouvelle fonctionnalité | `feat(ui): ajout dark mode toggle` |
| `fix` | Correction d'un bug | `fix(api): gestion réponse vide` |
| `docs` | Documentation modifiée | `docs(readme): mise à jour guide install` |
| `style` | Changement visuel, indentation, CSS | `style(header): ajuster le padding` |
| `refactor` | Réécriture sans ajout de fonctionnalité | `refactor(auth): simplifier logique login` |
| `test` | Ajout ou modification de tests | `test(api): ajouter cas erreur manquant` |
| `chore` | Tâche technique sans impact direct | `chore(deps): mise à jour dépendances` |

### Exemples concrets

```bash
# Kolan vient de finir la fonctionnalité "Consulter la page d'accueil"
# Fichiers modifiés : pageAccueil.html.twig et pageAccueil.css
git commit -m "feat(pageAccueil.html.twig/pageAccueil.css): consulter la page d'accueil"

# Modification du style d'un fichier
git commit -m "style(index.html.twig): modification couleur arrière plan"

# Correction d'un bug
git commit -m "fix(navbar): corriger l'affichage responsive"
```

---

## 4. Merge Requests (MR)

Chaque membre de l'équipe doit respecter les règles suivantes :

- **Créer une MR** vers `develop` à la fin de chaque feature ou bugfix.
- **Décrire clairement** ce que fait la MR (contexte, changements, tests effectués).
- **Ajouter les étiquettes** correspondantes à la MR.
- **Au moins une relecture** par un autre membre de l'équipe avant le merge.
- **Relire les MR des autres** pour comprendre le travail de chacun et maintenir la cohérence du code.

### Bonnes pratiques MR

- Garder les MR **courtes et ciblées** (une fonctionnalité = une MR).
- Répondre aux commentaires de review rapidement.
- Ne jamais merge sa propre MR sans validation.

---

## Récapitulatif rapide

```
Branche :   feature/nom-de-la-feature
Labels  :   feature → en cours → à review → validé
Commit  :   feat(scope): description à l'impératif en français
MR      :   vers develop → étiquettes → review obligatoire → merge
```