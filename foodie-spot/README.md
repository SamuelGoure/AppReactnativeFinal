# FoodieSpot — TP Final React Native

Application mobile de commande de repas en ligne, réalisée avec **Expo / React Native** dans le cadre du TP final ESTIAM E4.

---

## Lancement de l'application

### Prérequis

- Node.js ≥ 18
- Expo CLI : `npm install -g expo-cli`
- Expo Go sur votre téléphone (iOS / Android) **ou** un simulateur

### Installation

```bash
cd foodie-spot
npm install
```

### Démarrage

```bash
npx expo start
```

Scannez le QR code avec **Expo Go** (Android) ou l'app **Appareil photo** (iOS).

### Connexion au backend

Le backend tourne en local sur le port 4000. Pour l'exposer au téléphone physique, on utilise un tunnel :

```bash
# Installer cloudflared (une seule fois)
npm install -g cloudflared

# Lancer le backend d'abord
cd ../backend && npm start

# Puis dans un autre terminal, ouvrir le tunnel
npx cloudflared tunnel --url http://localhost:4000
```

Copiez l'URL générée (ex : `https://xxx.trycloudflare.com/`) dans `constants/config.ts` :

```ts
API_URL: 'https://xxx.trycloudflare.com/',
```

> **Note :** En mode démo, la connexion fonctionne avec n'importe quel email/mot de passe valide (format `nom@domaine.com`, 6 caractères minimum).

---

## Fonctionnalités implémentées

### Lot obligatoire

| Fonctionnalité | Écran / Fichier |
|---|---|
| Authentification (login / register) | `app/(auth)/login.tsx`, `register.tsx` |
| Validation des formulaires (email regex, mdp ≥ 6) | `login.tsx`, `register.tsx` |
| Liste des restaurants | `app/(tabs)/index.tsx` |
| Détail restaurant + menu | `app/restaurant/[id].tsx` |
| Détail plat | `app/dish/[id].tsx` |
| Panier + gestion quantités | `app/cart.tsx`, `contexts/cart-context.tsx` |
| Tunnel de commande (checkout) | `app/checkout.tsx` |
| Suivi de commande en temps réel (polling) | `app/tracking/[id].tsx` |
| Historique des commandes | `app/(tabs)/orders.tsx` |
| Profil utilisateur + photo | `app/(tabs)/profile.tsx` |
| Notifications push (local + Expo) | `app/(tabs)/notifications.tsx`, `hooks/use-notifications.ts` |
| Recherche de restaurants | `app/(tabs)/search.tsx` |
| Internationalisation FR / EN | `constants/translations.ts`, `contexts/locale-context.tsx` |

### Fonctionnalités innovantes (≥ 5)

| # | Fonctionnalité | Description |
|---|---|---|
| A | **Mode sombre** | Thème dynamique appliqué à tous les écrans via `useAppTheme()` + `makeStyles(isDark)` |
| B | **Géolocalisation + tri par distance** | Les restaurants sont triés par distance via la formule de Haversine (GPS réel) |
| C | **Mode hors-ligne avec sync** | Détection de la connexion via `NetInfo`, file d'attente des commandes, synchronisation automatique au retour en ligne |
| D | **Historique de recherche persisté** | Dernières recherches sauvegardées en `AsyncStorage`, suppression individuelle ou globale |
| E | **Écrans d'onboarding** | Introduction animée au premier lancement de l'app |

---

## Décisions techniques

### Expo Router (file-based routing)
Choix naturel avec Expo pour une navigation structurée, similaire à Next.js. Évite de configurer manuellement React Navigation. Les groupes `(auth)` et `(tabs)` isolent les flux d'authentification et l'interface principale.

### Context API (pas Redux)
L'état global se limite à : panier, utilisateur connecté, thème, locale. La Context API suffit sans sur-ingénierie. Contextes : `AuthContext`, `CartContext`, `ThemeContext`, `LocaleContext`.

### AsyncStorage pour la persistance locale
Utilisé pour : token JWT, thème, langue, historique de recherche, commandes hors-ligne. Simple et suffisant pour une app mobile de cette envergure.

### Tunnel Cloudflare (cloudflared)
`localhost.run` via SSH `-R` est instable sur Windows (connexion silencieuse coupée). Cloudflare Tunnel utilise QUIC, est plus fiable, et ne nécessite pas de compte.

### `makeStyles(isDark: boolean)`
Plutôt que d'écraser les styles avec un objet inline, chaque écran appelle `makeStyles(isDark)` dans un `useMemo`. Cela évite les recalculs inutiles et garde les styles co-localisés avec le composant.

### Mode démo (demo-data.ts)
Le backend peut être indisponible en présentation. Un mode démo injecte des données locales réalistes pour ne pas bloquer l'évaluation.

### Formule de Haversine
Calcul de distance géographique "as the crow flies" entre la position de l'utilisateur et chaque restaurant, sans dépendance externe. Précis pour des distances < 100 km.

---

## Améliorations réalisées

- **Tri géographique** : les restaurants les plus proches apparaissent en premier (demande d'autorisation de localisation).
- **Debounce sur la recherche** (300 ms) : évite les appels API à chaque frappe.
- **Refresh pull-to-refresh** sur l'accueil et les commandes.
- **Badge de notifications** : compteur sur l'icône de l'app.
- **Toast notifications** : feedback visuel non-bloquant pour les actions (ajout panier, erreur réseau, etc.).
- **Skeleton/Loader** : indicateur de chargement sur les listes en attente de données.
- **Protection des routes** : redirection automatique vers le login si non authentifié (`app/_layout.tsx`).

---

## Limites connues

- **Push tokens** : les tokens Expo Push nécessitent un appareil physique (pas de simulateur). Les notifications locales fonctionnent partout.
- **Photos de profil** : l'upload fonctionne en mode réel mais est simulé en mode démo (pas de stockage côté backend).
- **Statistiques profil** : le nombre de commandes et la note moyenne sont des données statiques (non calculées depuis l'API).
- **Tunnel instable** : l'URL Cloudflare change à chaque démarrage du tunnel. Mettre à jour `constants/config.ts` en conséquence.
- **Pas de paiement réel** : le checkout simule une transaction sans intégration d'une passerelle de paiement.
- **Tests unitaires** : pas de suite de tests automatisés (Jest / Testing Library) faute de temps.
