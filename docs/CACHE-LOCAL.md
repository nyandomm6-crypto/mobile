# Cache local — économie de données

> Objectif : éviter de re-télécharger les mêmes données et les mêmes images à
> chaque ouverture. Ce n'est pas un mode hors ligne complet : l'écoute des
> radios en direct nécessite toujours Internet.

## Ce qui est mis en cache

| Donnée | Emplacement local | Technologie |
|---|---|---|
| Radios, catégories, favoris, notifications | Base locale du téléphone | Cache persistant Firestore (IndexedDB) |
| Logos et images | Cache du WebView | Cache Storage (API navigateur) |
| Session de connexion | Stockage local Firebase Auth | Géré par Firebase |

## Comment ça fonctionne

1. **Premier chargement** : les données sont téléchargées une fois depuis
   Firestore et les images depuis Supabase.
2. **Chargements suivants** : l'application réaffiche la copie locale sans
   re-télécharger.
3. **Synchronisation** : les écouteurs `onSnapshot` ne reçoivent que les
   changements (ajout, modification, suppression).
4. **Suppression admin** : quand l'admin supprime une radio, Firestore envoie
   la suppression au téléphone ; la radio disparaît et son image est retirée du
   cache local.
5. **Hors ligne** : les données déjà en cache restent consultables. La
   suppression faite pendant ce temps est appliquée à la reconnexion.

## Fichiers concernés

| Fichier | Rôle |
|---|---|
| `src/services/firebase.ts` | Active le cache persistant Firestore |
| `src/services/firestore-cache.ts` | Lecture « cache d'abord » pour les listes |
| `src/composables/useRadio.ts` | Écoute temps réel des radios + nettoyage des images |
| `src/composables/useFavoris.ts` | Favoris calculés depuis les radios en cache |
| `src/composables/useNotifications.ts` | Notifications en temps réel |
| `src/services/image-cache.service.ts` | Cache local des images |
| `src/components/CachedImage.vue` | Composant image qui utilise le cache |

## Limites

- Le **premier** chargement nécessite Internet.
- Les **flux audio en direct** ne sont pas téléchargeables : l'écoute reste
  impossible sans réseau.
- Une suppression faite par l'admin pendant que le téléphone est hors ligne
  n'arrive qu'à la reconnexion.
- Android peut vider le cache si le stockage du téléphone est saturé.
- Les images distantes doivent autoriser CORS pour être mises en cache ; sinon
  elles s'affichent normalement mais sans être conservées localement.

## Rebuild Android

Après modification du code web :

```bash
npm run build
npx cap sync android
```
