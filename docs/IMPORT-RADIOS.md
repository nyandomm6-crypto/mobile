# Import de radios — Radio Browser & catalogue intégré

## Accès

Connecté en **administrateur** : `Tableau de bord > Importer des radios`
(route `/admin/import`, protégée par `requiresAdmin`).

## Deux sources d'import

### 1. Radio Browser (API publique, sans clé)

Recherche par **nom**, **pays** ou **genre**, plus les classements
**Top clics** et **Top votes**. Chaque station peut être importée en un clic
(titre, flux, pays, logo, catégorie déduite des tags).

Points d'entrée utilisés (`src/services/radiobrowser.service.ts`) :

- `/json/stations`
- `/json/stations/search`
- `/json/stations/topclick`
- `/json/stations/topvote`
- `/json/countries`, `/json/languages`, `/json/tags`, `/json/codecs`, `/json/stats`
- `/json/stations/byuuid/{uuid}`
- `/json/stations/byname/{name}`
- `/json/stations/bycountry/{country}`
- `/json/stations/bylanguage/{language}`
- `/json/stations/bytag/{tag}`
- `/m3u/stations/bycountry/{country}`

Deux miroirs sont essayés automatiquement (`de1` puis `all`) et l'API autorise
le CORS (`Access-Control-Allow-Origin: *`).

### 2. Catalogue intégré de flux directs (section 7 de `radio(url).md`)

~60 stations Madagascar / France / Royaume-Uni / États-Unis, importables
individuellement ou par lot de 8. Les flux **HTTPS** fonctionnent partout ;
les flux **HTTP** nécessitent l'application native (mixed content autorisé).

Les logos manquants utilisent `public/logo-fallback.svg`.

## API fournisseurs (nécessitent un identifiant ou un contrat)

`src/services/stationMeta.service.ts` fournit des clients typés pour :

- **Radio.co** : station, morceau courant, statut
- **AzuraCast** : now playing, stations, station, historique, statut
- **Radiojar** : now playing
- **TuneIn** : recherche OPML (soumise aux conditions TuneIn)

**Radioplayer** et **Radioo** nécessitent une clé/partenariat commercial :
ils sont documentés dans `PARTNER_APIS` et ne sont pas appelés avec des
identifiants factices.

## Déduplication

Une station n'est pas réimportée si son flux est déjà présent dans Firestore
(comparaison sur `streamUrl` normalisée). Les imports groupés ne créent pas de
notification pour éviter de spammer les utilisateurs.
