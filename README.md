# 🎨 KPSULL - Marketplace des Créateurs

Une marketplace moderne mettant en relation créateurs et clients, construite avec Svelte et respectant les principes de Clean Architecture.

## ✨ Fonctionnalités

### 🛍️ Pour les Clients
- **Navigation intuitive** avec filtres dynamiques (catégories, prix, recherche)
- **Catalogue de créations** avec images et descriptions détaillées
- **Panier et commandes** avec suivi de livraison
- **Compte personnel** avec historique des achats

### 🎨 Pour les Créateurs
- **Dashboard complet** avec statistiques et vue d'ensemble
- **Gestion CRUD des produits** (création, modification, suppression)
- **Système d'abonnement** (100€/mois ou 1000€/an)
- **Gestion des commandes** avec génération de bordereaux
- **Commission transparente** de 5% sur les ventes

### 🔐 Authentification
- **Lucia Auth** pour la gestion sécurisée des sessions
- **Rôles différenciés** (client/créateur) avec interfaces adaptées
- **Inscription guidée** avec choix du type de compte

## 🏗️ Architecture Technique

### Stack
- **Frontend :** Svelte + SvelteKit
- **Styling :** TailwindCSS + DaisyUI
- **Base de données :** PostgreSQL (Docker)
- **ORM :** Drizzle ORM
- **Authentification :** Lucia
- **Architecture :** Clean Architecture Pattern

### Structure du Projet
```
src/
├── domain/              # Logique métier pure
│   ├── entities/        # Entités du domaine (User, Product, Order...)
│   ├── repositories/    # Interfaces des repositories
│   └── use-cases/       # Cas d'utilisation métier
├── infrastructure/      # Couche d'infrastructure
│   └── persistence/     # Implémentation bases de données
├── application/         # Services et règles métier
│   └── services/
├── ui/                  # Interface utilisateur
│   ├── components/      # Composants réutilisables
│   └── pages/           # Pages Svelte
└── routes/              # Routes SvelteKit
```

## 🎨 Design System

### Couleurs
- **Primaire :** `#ea580c` (Orange KPSULL)
- **Pas de couleur secondaire** (design sobre)

### Typographie
- **Logo :** Police Asimovian (Orbitron en fallback)
- **Interface :** System fonts pour la lisibilité

### Composants
- **Coins arrondis** par défaut (`rounded-2xl`)
- **Espacement unifié** avec classes Tailwind
- **Design moderne** inspiré de ly0t.fr

## 🚀 Installation et Démarrage

### Prérequis
- Node.js 18+
- Docker (pour PostgreSQL)
- npm ou pnpm

### Installation
```bash
# Cloner le projet
git clone <repository-url>
cd svelte-kpsull

# Installer les dépendances
npm install

# Configurer l'environnement
cp env.example .env
# Modifier .env avec vos paramètres

# Démarrer PostgreSQL
npm run db:start

# Créer le schéma de base de données
npm run db:push

# Peupler avec les données initiales
npm run db:seed

# Démarrer le serveur de développement
npm run dev
```

### Variables d'Environnement
```env
DATABASE_URL="postgresql://root:mysecretpassword@localhost:5432/local"
PLATFORM_COMMISSION_RATE=0.05
CREATOR_MONTHLY_SUBSCRIPTION=100.00
CREATOR_ANNUAL_SUBSCRIPTION=1000.00
PUBLIC_DOMAIN="http://localhost:5173"
SESSION_SECRET="your-secret-key"
```

## 📦 Scripts Disponibles

```bash
npm run dev              # Démarrage développement
npm run build           # Build de production
npm run preview         # Prévisualisation du build

npm run db:start        # Démarrer PostgreSQL (Docker)
npm run db:push         # Appliquer le schéma DB
npm run db:seed         # Peupler la DB
npm run db:studio       # Interface Drizzle Studio

npm run lint            # Linter ESLint
npm run check           # Vérification TypeScript
```

## 🗃️ Base de Données

### Entités Principales
- **Users** - Utilisateurs (clients/créateurs) avec rôles
- **Products** - Produits des créateurs avec catégories
- **Orders** - Commandes avec items et livraison
- **Cart** - Paniers clients temporaires
- **Categories** - Hiérarchie de catégories produits
- **Subscriptions** - Abonnements créateurs

### Relations
- User 1:N Products (créateur)
- User 1:N Orders (client)
- Order 1:N OrderItems
- Category 1:N Products (hiérarchique)

## 🎯 Modèle Économique

### Abonnements Créateurs
- **Mensuel :** 100€/mois
- **Annuel :** 1000€/an (2 mois gratuits)

### Commissions
- **5%** prélevés sur chaque vente
- Affichage transparent lors de l'achat
- Calcul automatique dans le dashboard créateur

## 🔜 Fonctionnalités Futures

- [ ] Intégration Stripe pour les paiements
- [ ] Système de reviews et ratings
- [ ] Messagerie créateur/client
- [ ] Analytics avancées
- [ ] API mobile
- [ ] Notifications push
- [ ] Système de promotions
- [ ] Multi-langues

## 📝 Notes de Développement

### Principes Respectés
- **Clean Architecture** stricte
- **Séparation des responsabilités**
- **Composants réutilisables**
- **Code maintenable** et testable
- **Performance optimisée**

### Bonnes Pratiques
- Types TypeScript stricts
- Gestion d'erreurs complète
- Validation côté client et serveur
- Responsive design mobile-first
- Accessibilité (ARIA, navigation clavier)

---

**KPSULL** - *Votre marketplace créative* 🎨