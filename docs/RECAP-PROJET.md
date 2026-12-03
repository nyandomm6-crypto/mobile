# Ce que j'ai fait — P0 + intégration des APIs

> Salut, voilà uniquement ce que j'ai fait sur le projet, pas le projet en entier.
> `[x]` = fait.

## 1. Le P0 — les correctifs prioritaires

### Nettoyer le dépôt

- [x] J'ai créé un **`.gitignore`**.
- [x] J'ai sorti **`dist/`** du suivi git (on ne versionne pas un build).
- [x] J'ai sorti **`dataconnect-debug.log`** du suivi git (219 Ko de vieux logs inutiles).
- [x] J'ai ajouté **`.env.example`** pour montrer les variables sans publier les vraies clés.
- [x] J'ai vérifié que `.env` ne serait plus commité par erreur.


### Débloquer l'ajout d'image

Le problème : `VITE_STORAGE_FUNCTION_URL` est vide, donc l'upload vers Supabase échoue et on ne peut pas ajouter de radio.

- [x] J'ai ajouté un champ **« URL de l'image »** dans le formulaire admin.
- [x] On peut donc coller une URL d'image sans passer par Supabase.
- [x] J'ai ajouté un **aperçu immédiat** quand on colle une URL.
- [x] Si un fichier est choisi, il remplace l'URL (l'upload reste possible quand Supabase sera configuré).
- [x] J'ai ajouté un **logo de secours** : `public/logo-fallback.svg`, affiché si une image distante est cassée.

### Éviter le spam de notifications

- [x] J'ai modifié `radioService.create()` pour accepter `{ notify: false }`.
- [x] Comme ça, un import groupé ne crée pas une notification par radio.

---

## 2. L'ajout des APIs

### Radio Browser — API complète, sans clé

- [x] J'ai créé `src/services/radiobrowser.service.ts`.
- [x] J'ai intégré **tous les endpoints** de `radio(url).md` :
  - [x] `/json/stations`
  - [x] `/json/stations/search`
  - [x] `/json/stations/topclick`
  - [x] `/json/stations/topvote`
  - [x] `/json/countries`
  - [x] `/json/languages`
  - [x] `/json/tags`
  - [x] `/json/codecs`
  - [x] `/json/stats`
  - [x] `/json/stations/byuuid/{uuid}`
  - [x] `/json/stations/byname/{name}`
  - [x] `/json/stations/bycountry/{country}`
  - [x] `/json/stations/bylanguage/{language}`
  - [x] `/json/stations/bytag/{tag}`
  - [x] `/m3u/stations/bycountry/{country}`
- [x] J'ai ajouté une bascule automatique entre **deux miroirs** (`de1` puis `all`) + un timeout.
- [x] J'ai testé l'API en direct avec `curl` → elle répond bien et autorise le CORS.

### Catalogue de flux directs

- [x] J'ai créé `src/data/directStreams.ts`.
- [x] J'ai repris **~60 radios réelles** de la section 7 du fichier :
  - [x] Madagascar
  - [x] France
  - [x] Royaume-Uni
  - [x] États-Unis
- [x] J'ai ajouté pour chacune : titre, flux, pays, catégorie.
- [x] J'ai distingué les flux **HTTPS** (marchent partout) et **HTTP** (app native surtout).
- [x] Ce catalogue sert aussi de **données de démo** prêtes à importer.

### Page d'import pour l'admin

- [x] J'ai créé `src/views/admin/AdminImportPage.vue`.
- [x] J'ai ajouté la route **`/admin/import`**, protégée par `requiresAdmin`.
- [x] J'ai ajouté un bouton **« Importer des radios »** sur le tableau de bord admin.
- [x] Onglet **Radio Browser** :
  - [x] recherche par nom
  - [x] recherche par pays
  - [x] recherche par genre
  - [x] Top clics
  - [x] Top votes
- [x] Onglet **Catalogue** :
  - [x] filtre par pays
  - [x] import individuel
  - [x] import par lot de 8
- [x] J'ai ajouté la **déduplication** (on ne réimporte pas un flux déjà présent).
- [x] J'ai ajouté la **catégorie automatique** à partir des tags.
- [x] J'ai ajouté la **création automatique des catégories** si elles manquent.
- [x] J'ai ajouté un logo de secours pour les favicons manquants ou cassés.

### APIs fournisseurs

- [x] J'ai créé `src/services/stationMeta.service.ts`.
- [x] J'ai ajouté des clients typés pour :
  - [x] **Radio.co** : station, morceau courant, statut.
  - [x] **AzuraCast** : now playing, stations, station, historique, statut.
  - [x] **Radiojar** : now playing.
  - [x] **TuneIn** : recherche OPML.
- [x] J'ai documenté **Radioplayer** et **Radioo** dans `PARTNER_APIS` : ils demandent une clé ou un contrat, donc je ne les ai pas appelés avec de faux identifiants.

### Documentation

- [x] J'ai créé `docs/IMPORT-RADIOS.md` pour expliquer l'import et les APIs.

---

## 3. Vérifications que j'ai faites

- [x] `vue-tsc --noEmit` → **0 erreur**.
- [x] `vite build` → **OK**.
- [x] API Radio Browser testée en direct → **stations récupérées**.
- [x] `dist/logo-fallback.svg` bien généré.


---

## 4. Fichiers que j'ai touchés

| Fichier | Ce que j'ai fait |
|---|---|
| `.gitignore` | Créé |
| `.env.example` | Créé |
| `public/logo-fallback.svg` | Créé |
| `src/services/radiobrowser.service.ts` | Créé — toute l'API Radio Browser |
| `src/data/directStreams.ts` | Créé — ~60 flux directs |
| `src/services/stationMeta.service.ts` | Créé — Radio.co / AzuraCast / Radiojar / TuneIn |
| `src/views/admin/AdminImportPage.vue` | Créé — page d'import |
| `src/router/index.ts` | Ajout de la route `/admin/import` |
| `src/views/admin/AdminDashboardPage.vue` | Ajout du bouton « Importer des radios » |
| `src/views/admin/AdminRadioFormPage.vue` | Ajout du champ URL d'image |
| `src/services/radio.service.ts` | Option `notify: false` pour les imports groupés |
| `src/components/RadioCard.vue` | Logo de secours si l'image casse |
| `docs/IMPORT-RADIOS.md` | Créé — doc de l'import |
| `docs/RECAP-PROJET.md` | Ce fichier |

---

## 5. Si je résume en 3 lignes

- [x] **P0 :** dépôt nettoyé + ajout d'image par URL pour débloquer la démo.
- [x] **APIs :** Radio Browser complet + catalogue de ~60 radios + page d'import admin.
- [x] **Vérifié :** type-check et build passent.
