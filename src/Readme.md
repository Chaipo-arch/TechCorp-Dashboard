# 📋 Internal Tools Management Dashboard

Ce projet est la réalisation d'un test technique frontend de 3 jours. Il s'agit d'un tableau de bord d'administration IT permettant de monitorer et gérer les outils SaaS internes d'une entreprise à travers 3 phases évolutives : Dashboard (Fondations), Tools (Catalogue interactif) et Analytics (Visualisation de données).

## 🚀 Quick Start

**Installation et lancement en une commande**

Assurez-vous d'avoir Node.js installé. À la racine du projet, exécutez :

\`\`\`bash
npm install
npm run dev
\`\`\`
L'application sera accessible par défaut sur \`http://localhost:5173\` (si généré avec Vite).

## 🏗️ Architecture

Le projet est structuré pour être modulaire, scalable et facilement maintenable sur les 3 pages demandées :

\`\`\`text
src/
├── components/      # Composants UI réutilisables (ToolsModal, ToolDetailsModal...)
├── pages/           # Pages principales (Dashboard, ToolsPage, AnalyticsPage)
├── hooks/           # Logique métier et data fetching (useTools.ts)
├── utils/           # Fonctions utilitaires (formatter.ts pour les devises)
├── styles/          # Configuration du thème global
└── App.tsx          # Configuration du routage (react-router-dom)
\`\`\`

## 🎨 Design System Evolution

Bien que Tailwind ait été mentionné comme option, le parti pris a été d'utiliser **Material-UI (MUI)** avec une forte customisation (thème global) pour assurer une base ultra-robuste.
* **Jour 6 :** Création des variables de thème (Palette Dark/Light, typographie Inter) et des composants de base (Paper, Grid, Chips).
* **Jour 7 & 8 :** Réutilisation stricte de ces tokens (couleurs de statuts : active, expiring, unused) pour garantir une cohérence visuelle parfaite sans l'aide de mockups. Les icônes proviennent de `lucide-react`.

## 🔗 Navigation & User Journey

Le flow utilisateur a été pensé de manière "seamless" avec `react-router-dom` :
1. **`/` (Dashboard) :** Vue d'ensemble, KPIs et raccourcis vers les actions principales.
2. **`/tools` (Tools Page) :** Exploration profonde du catalogue. L'URL se met à jour dynamiquement via `useSearchParams` pour conserver l'état de la recherche.
3. **`/analytics` (Analytics Page) :** Navigation croisée permise (ex: clic sur l'alerte de budget qui redirige vers `/tools?status=unused`).

## 📊 Data Integration Strategy

Les données sont consommées depuis l'API JSON Server (`https://tt-jsonserver-01.alt-tools.tech/`).
* **Custom Hook (`useTools`) :** Centralisation de la logique de fetch pour éviter la duplication de code.
* **Memoization :** Utilisation intensive de `useMemo` dans `ToolsPage` et `AnalyticsPage` pour calculer les filtres croisés, les agrégations par département et les métriques sans re-rendre toute l'interface inutilement.

## 📱 Progressive Responsive Design

L'approche Mobile-First a été appliquée via les systèmes de grilles de MUI :
* **Mobile (< 640px) :** Stack vertical complet (`xs={12}`), simplification des tableaux (défilement horizontal sécurisé via `TableContainer`), graphiques adaptés en hauteur.
* **Tablette & Desktop :** Exploitation de l'espace avec des grilles hybrides (ex: KPIs en 2x2 puis 1x4, graphiques en `lg={6}` ou `lg={4}`).

## 🧪 Testing Strategy

*Note : À adapter selon ce que tu as réellement implémenté.*
La stratégie de qualité repose sur :
* **Typage strict :** Utilisation d'interfaces TypeScript (`Tool`, etc.) pour éviter les erreurs d'exécution liées au payload de l'API.
* **Isolation :** Séparation claire entre la logique de la donnée (hooks) et l'UI (composants) permettant des tests unitaires isolés (via Jest/React Testing Library dans une itération future).

## ⚡ Performance Optimizations

Pour garantir la fluidité de cette application de type SPA :
* **Calculs différés :** Tous les calculs de data-viz (Spend Evolution, Top Expensive) et les tris de tableaux sont enveloppés dans des `useMemo`.
* **Rendu des graphiques :** Utilisation de `ResponsiveContainer` (Recharts) géré via Flexbox (`flexGrow: 1`, `minHeight: 0`) pour éviter les re-calculs coûteux du layout DOM.

## 🎯 Design Consistency Approach

Le plus grand défi (J7-J8) était de maintenir la cohérence sans maquette.
* **Centralisation :** Les fonctions comme `getStatusColor` ou `formatCurrency` sont standardisées.
* **Composants Layout :** L'espacement des cartes (`p={3}`, `borderRadius={3}`) et les élévations (bordures discrètes `theme.palette.divider`) sont répliqués strictement de la page Dashboard aux vues analytiques.

## 📈 Data Visualization Philosophy

La librairie **Recharts** a été choisie pour sa flexibilité et son intégration native avec React.
* **AreaChart (Evolution) :** Utilisation de gradients SVG (`<linearGradient>`) basés sur les couleurs primaires du thème pour un aspect moderne.
* **PieChart (Départements) :** Format Donut pour un rendu plus aéré, utilisant une palette de couleurs générique du Design System.
* **BarChart (Top Outils) :** Layout horizontal pour une meilleure lisibilité des noms d'outils longs. Nettoyage et forçage des types (String -> Number) pour éviter les bugs d'échelle de l'axe X.

## 🔮 Next Steps / Complete App Vision

Pour transformer ce prototype en un véritable produit SaaS :
1. **Authentification & Rôles :** Ajouter des vues restreintes selon le rôle de l'utilisateur (Admin IT vs Manager de département).
2. **Real-time & Webhooks :** Remplacer le "pull" manuel par des WebSockets pour la mise à jour des coûts en direct.
3. **Drill-down Analytics :** Cliquer sur une part du Donut Chart pour filtrer instantanément le tableau des outils sur ce département précis.
4. **Export Engine :** Génération de rapports PDF/CSV depuis la page Analytics pour les revues budgétaires.