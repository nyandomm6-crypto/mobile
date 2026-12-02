# RADIO LIVE

## Cahier des charges technique et guide de développement

*Version :* 1.0  
*Type :* Application mobile Android  
*Frontend :* Ionic Vue + TypeScript  
*Backend :* Firebase Functions  
*Authentification :* Firebase Authentication  
*Base de données :* Cloud Firestore  
*Notifications :* Firebase Cloud Messaging (FCM)  
*Stockage des images :* Supabase Storage  
*Framework mobile :* Capacitor

---

# 1. Présentation du projet

## 1.1. Description

Radio Live est une application mobile permettant aux utilisateurs de découvrir et d'écouter différentes stations de radio en direct depuis leur téléphone.

L'application possède deux types d'utilisateurs :

- Administrateur : responsable de la gestion et de la publication des radios.
    
- Utilisateur : peut consulter les radios, les écouter, gérer ses favoris et recevoir des notifications.
    

L'application utilise Firebase pour l'authentification, le backend, la base de données et les notifications.

Supabase est utilisé uniquement pour stocker les images et les fichiers médias.

## 1.2. Objectifs

Les principaux objectifs sont :

1. Centraliser plusieurs radios dans une seule application.
    
2. Permettre l'écoute des radios en direct.
    
3. Permettre à l'administrateur de publier de nouvelles radios.
    
4. Permettre aux utilisateurs de gérer leurs radios favorites.
    
5. Informer les utilisateurs lorsqu'une nouvelle radio est publiée.
    
6. Proposer une interface mobile moderne et responsive.
    
7. Générer une application Android installable au format APK.
    

## 1.3. Fonctionnalités principales

|Fonctionnalité|Administrateur|Utilisateur|
|---|---|---|
|Connexion|Oui|Oui|
|Inscription|Non|Oui|
|Consulter les radios|Oui|Oui|
|Ajouter une radio|Oui|Non|
|Modifier une radio|Oui|Non|
|Supprimer une radio|Oui|Non|
|Écouter une radio|Oui|Oui|
|Ajouter aux favoris|Non|Oui|
|Supprimer des favoris|Non|Oui|
|Recevoir des notifications|Oui|Oui|
|Consulter les notifications|Oui|Oui|
|Gérer les utilisateurs|Oui|Non|

---

# 2. Architecture technique

## 2.1. Architecture générale

                    APPLICATION MOBILE
                       IONIC VUE
                    Vue 3 + TypeScript
                           |
                           |
                   FIREBASE AUTH
                           |
                    Identification
                           |
                    Firebase ID Token
                           |
                           v
                    FIREBASE BACKEND
                    Cloud Functions
                           |
             +-------------+-------------+
             |             |             |
             v             v             v
         Firestore      Firebase       FCM
         Database       Admin SDK      Push
             |             |             |
             |             |             |
             v             v             v
          Radios       Supabase       Android
          Favoris      Storage        Devices
          Users        Uploads
          Notifications

## 2.2. Répartition des responsabilités

|Service|Responsabilité|
|---|---|
|Ionic Vue|Interface utilisateur|
|Vue Router|Navigation entre les pages|
|Pinia|Gestion de l'état global|
|Firebase Authentication|Connexion et inscription|
|Cloud Firestore|Stockage des données|
|Firebase Functions|Backend et API REST|
|Firebase Admin SDK|Vérification des utilisateurs et rôles|
|Firebase Cloud Messaging|Notifications push|
|Supabase Storage|Stockage des images|
|Capacitor|Accès aux fonctionnalités Android|
|HTML Audio|Lecture des flux radio|

## 2.3. Communication entre les services

### Connexion

Utilisateur
    |
    v
Ionic Vue
    |
    v
Firebase Authentication
    |
    v
Firebase ID Token
    |
    v
Utilisateur authentifié

### Ajout d'une radio

Administrateur
    |
    v
Formulaire Ionic
    |
    +------> Upload image
    |              |
    |              v
    |        Backend Firebase
    |              |
    |              v
    |        Supabase Storage
    |              |
    |              v
    |          Image URL
    |
    v
Firebase Functions
    |
    v
Vérification du rôle admin
    |
    v
Firestore
    |
    v
Nouvelle radio enregistrée
    |
    v
Notification automatique

---

# 3. Gestion des utilisateurs et authentification

## 3.1. Firebase Authentication

Firebase Authentication sera utilisé pour :

- Inscription.
    
- Connexion.
    
- Déconnexion.
    
- Réinitialisation du mot de passe.
    
- Vérification de l'état de connexion.
    
- Récupération de l'utilisateur connecté.
    

Méthodes d'authentification prévues :

- Email et mot de passe.
    
- Google (fonctionnalité facultative).
    

## 3.2. Gestion des rôles

Deux rôles sont disponibles :

ADMIN
USER

Le rôle doit être vérifié côté backend.

Un utilisateur ne doit jamais pouvoir modifier lui-même son rôle depuis l'application.

Les rôles administrateurs seront attribués par Firebase Admin SDK, par exemple avec des Custom Claims.

Exemple de profil :

{
  "uid": "firebase-user-id",
  "nom": "Administrateur",
  "email": "admin@example.com",
  "role": "admin",
  "photoURL": null,
  "actif": true,
  "createdAt": "timestamp"
}

## 3.3. Collection Firestore : users

Chemin :

users/{uid}

|Champ|Type|Description|
|---|---|---|
|uid|String|Identifiant Firebase|
|nom|String|Nom complet|
|email|String|Adresse email|
|role|String|admin ou user|
|photoURL|String|Photo de profil|
|actif|Boolean|État du compte|
|createdAt|Timestamp|Date de création|
|updatedAt|Timestamp|Date de modification|

---

# 4. Gestion des radios

## 4.1. Présentation

L'administrateur peut gérer les stations de radio depuis un espace d'administration.

Chaque radio contient :

- Un titre.
    
- Une description.
    
- Un logo ou une image.
    
- Une URL de streaming.
    
- Une catégorie.
    
- Un pays.
    
- Un statut de publication.
    

## 4.2. Collection Firestore : radios

Chemin :

radios/{radioId}

Structure :

|Champ|Type|Description|
|---|---|---|
|id|String|Identifiant radio|
|titre|String|Nom de la radio|
|description|String|Présentation|
|imageUrl|String|URL publique de l'image|
|imagePath|String|Chemin dans Supabase|
|streamUrl|String|URL du flux audio|
|categorieId|String|Identifiant catégorie|
|pays|String|Pays d'origine|
|actif|Boolean|Radio disponible|
|createdBy|String|UID administrateur|
|createdAt|Timestamp|Date publication|
|updatedAt|Timestamp|Date modification|

Exemple :

{
  "titre": "Radio Madagascar",
  "description": "Radio musicale en direct",
  "imageUrl": "https://example.supabase.co/storage/v1/object/public/radio-media/logos/radio-madagascar.png",
  "imagePath": "logos/radio-madagascar.png",
  "streamUrl": "https://stream.example.com/live",
  "categorieId": "musique",
  "pays": "Madagascar",
  "actif": true,
  "createdBy": "admin-uid",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}

*Important :* streamUrl doit être une véritable URL de flux audio compatible avec le lecteur. Une page web ordinaire n'est pas nécessairement une URL de streaming.

## 4.3. Gestion des catégories

Collection :

categories/{categorieId}

Exemple :

{
  "nom": "Musique",
  "description": "Radios musicales",
  "actif": true,
  "createdAt": "timestamp"
}

Catégories proposées :

- Musique.
    
- Actualités.
    
- Sport.
    
- Culture.
    
- Religion.
    
- Éducation.
    
- Divertissement.
    

## 4.4. Formulaire administrateur

Le formulaire d'ajout d'une radio contient :

|Champ|Type|Obligatoire|
|---|---|---|
|Titre|Texte|Oui|
|Description|Texte|Non|
|Image|Fichier image|Oui|
|URL Streaming|URL|Oui|
|Catégorie|Sélection|Oui|
|Pays|Sélection ou texte|Oui|
|Statut|Switch|Oui|

Avant la publication, le frontend doit vérifier :

- La présence du titre.
    
- La validité de l'URL.
    
- Le format de l'image.
    
- La taille de l'image.
    
- La présence de la catégorie.
    

Le backend doit également effectuer ses propres validations.

---

# 5. Supabase Storage

## 5.1. Rôle

Supabase Storage est utilisé pour stocker les fichiers médias.

Dans la première version :

- Logos des radios.
    
- Images de couverture.
    
- Images utilisées dans les notifications.
    

Les flux radio en direct ne sont pas stockés dans Supabase. Ils sont lus directement depuis les serveurs des stations.

## 5.2. Création du bucket

Dans Supabase :

1. Ouvrir le projet.
    
2. Aller dans Storage.
    
3. Cliquer sur New Bucket.
    
4. Nommer le bucket radio-media.
    
5. Configurer les règles d'accès.
    

Organisation :

radio-media/
|
+-- logos/
|   +-- radio-001.png
|   +-- radio-002.png
|   +-- radio-003.jpg
|
+-- covers/
|   +-- cover-001.jpg
|
+-- notifications/
    +-- notification-001.png

## 5.3. Processus d'upload

L'application ne doit pas envoyer directement les fichiers avec une politique anonyme ouverte.

Le processus recommandé :

1. L'administrateur sélectionne une image.
    
2. Ionic récupère le Firebase ID Token.
    
3. Ionic envoie l'image au backend Firebase.
    
4. Firebase Functions vérifie le token.
    
5. Firebase vérifie que l'utilisateur possède le rôle admin.
    
6. Le backend envoie le fichier vers Supabase Storage.
    
7. Le backend récupère le chemin et l'URL de l'image.
    
8. Le backend enregistre les informations dans Firestore.
    

La clé Supabase Secret doit rester dans les secrets du backend Firebase.

Elle ne doit jamais être intégrée dans le frontend Ionic.

## 5.4. Suppression d'une radio

Lorsqu'une radio est supprimée :

1. Récupérer son imagePath.
    
2. Supprimer son document Firestore.
    
3. Supprimer l'image de Supabase Storage.
    
4. Nettoyer les références dans les favoris si nécessaire.
    

La suppression de l'image doit être gérée de manière fiable, même si une opération échoue.

---

# 6. Lecteur radio en direct

## 6.1. Objectif

Le lecteur permet d'écouter une station directement depuis l'application.

Fonctionnalités :

- Lecture.
    
- Pause.
    
- Reprise.
    
- Affichage du logo.
    
- Affichage du nom de la radio.
    
- Indicateur de chargement.
    
- Gestion des erreurs.
    
- Arrêt de la radio précédente lorsqu'une nouvelle radio est sélectionnée.
    

## 6.2. Technologie

Utiliser l'élément HTML5 :

<audio></audio>

Pour les flux compatibles :

const audio = new Audio();

audio.src = radio.streamUrl;
audio.preload = 'none';

await audio.play();

Arrêter la lecture :

audio.pause();
audio.currentTime = 0;

## 6.3. Gestion des événements

Le lecteur doit gérer :

|Événement|Comportement|
|---|---|
|play|Lecture commencée|
|pause|Lecture suspendue|
|waiting|Chargement|
|playing|Lecture effective|
|error|Erreur de lecture|
|ended|Flux terminé|

Attention :

- Certaines radios utilisent MP3.
    
- Certaines utilisent AAC.
    
- D'autres utilisent HLS.
    
- Certains flux nécessitent des configurations spécifiques.
    
- Les problèmes CORS peuvent empêcher certaines requêtes.
    
- Les URL HTTP peuvent être bloquées par les règles réseau Android.
    

Il faudra tester les flux réels sur Android.

Pour les flux HLS, prévoir une solution compatible avec le format utilisé et les plateformes ciblées.

## 6.4. Lecture en arrière-plan

La lecture doit idéalement continuer lorsque l'utilisateur quitte l'écran du lecteur.

Pour une application Android complète, prévoir :

- Gestion du cycle de vie de l'application.
    
- Notification média avec commandes lecture/pause.
    
- Contrôles sur l'écran de verrouillage.
    
- Gestion des interruptions audio.
    
- Service de lecture adapté à Android.
    

Le simple élément HTML <audio> ne garantit pas à lui seul toutes ces fonctionnalités natives.

---

# 7. Gestion des favoris

## 7.1. Organisation Firestore

Les favoris seront enregistrés dans une sous-collection utilisateur.

Chemin :

users/{uid}/favoris/{radioId}

Exemple :

{
  "radioId": "radio-001",
  "createdAt": "timestamp"
}

## 7.2. Fonctionnalités

- Ajouter une radio aux favoris.
    
- Supprimer une radio des favoris.
    
- Afficher les radios favorites.
    
- Vérifier si une radio est déjà favorite.
    

## 7.3. Règles métier

Un utilisateur :

- Peut uniquement gérer ses propres favoris.
    
- Ne peut pas modifier les favoris d'un autre utilisateur.
    
- Ne peut pas ajouter plusieurs fois la même radio.
    
- Ne peut pas ajouter une radio inexistante ou désactivée.
    

---

# 8. Notifications Firebase Cloud Messaging

## 8.1. Objectif

Lorsqu'un administrateur publie une nouvelle radio, tous les utilisateurs concernés reçoivent une notification.

Exemple :

Nouvelle radio disponible !

Découvrez Radio Madagascar.
Écoutez-la dès maintenant sur Radio Live.

## 8.2. Architecture

ADMIN
  |
  v
Firebase Functions
  |
  v
Firestore
  |
  | Nouvelle radio créée
  v
Cloud Function Trigger
  |
  v
Firebase Admin SDK
  |
  v
Firebase Cloud Messaging
  |
  v
Appareils Android

## 8.3. Collection des appareils

Chemin :

users/{uid}/devices/{deviceId}

Structure :

{
  "fcmToken": "FCM_DEVICE_TOKEN",
  "platform": "android",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}

Un même utilisateur peut avoir plusieurs appareils.

Les tokens doivent être mis à jour régulièrement et les tokens invalides doivent être supprimés.

## 8.4. Déclenchement automatique

Utiliser un déclencheur Firebase Functions :

onDocumentCreated("radios/{radioId}", ...)

Au moment de la création :

1. Vérifier que la radio est publiée.
    
2. Créer un document dans notifications.
    
3. Récupérer les tokens des appareils inscrits aux notifications.
    
4. Envoyer une notification avec Firebase Admin SDK.
    
5. Supprimer les tokens invalides.
    

La notification ne doit pas être envoyée lors d'une simple modification d'une radio.

## 8.5. Collection notifications

Chemin :

notifications/{notificationId}

Structure :

{
  "titre": "Nouvelle radio disponible",
  "message": "Découvrez Radio Madagascar",
  "radioId": "radio-001",
  "imageUrl": "https://example.com/radio.png",
  "createdAt": "timestamp",
  "actif": true
}

## 8.6. Gestion des notifications dans l'application

L'utilisateur pourra :

- Recevoir une notification push.
    
- Consulter l'historique.
    
- Ouvrir la radio concernée en cliquant sur la notification.
    
- Marquer une notification comme lue.
    

Prévoir une sous-collection de lecture :

users/{uid}/notificationReads/{notificationId}

Ainsi, l'état de lecture sera propre à chaque utilisateur.

## 8.7. Configuration Android

Dans Firebase Console :

1. Ouvrir Project Settings.
    
2. Aller dans General.
    
3. Ajouter une application Android.
    
4. Définir le package Android.
    
5. Télécharger google-services.json.
    
6. Placer le fichier dans :
    

android/app/google-services.json

Pour Capacitor :

npm install @capacitor/push-notifications
npx cap sync android

Il faudra également configurer les permissions et le comportement des notifications Android selon la version ciblée.

---

# 9. Backend Firebase Functions

## 9.1. Responsabilités

Le backend Firebase sera responsable de :

- Vérifier les utilisateurs.
    
- Vérifier les rôles.
    
- Gérer les radios.
    
- Gérer les favoris.
    
- Gérer les uploads Supabase.
    
- Envoyer les notifications.
    
- Contrôler les opérations sensibles.
    

## 9.2. API REST

Préfixe :

/api

### Authentification et profil

|Méthode|Endpoint|Description|
|---|---|---|
|GET|`/api/me`|Profil connecté|
|PUT|`/api/me`|Modifier son profil|

L'inscription et la connexion sont gérées par Firebase Authentication.

### Radios

|Méthode|Endpoint|Accès|
|---|---|---|
|GET|`/api/radios`|Public|
|GET|`/api/radios/:id`|Public|
|POST|`/api/radios`|Admin|
|PUT|`/api/radios/:id`|Admin|
|DELETE|`/api/radios/:id`|Admin|

### Favoris

|Méthode|Endpoint|Accès|
|---|---|---|
|GET|`/api/favoris`|Utilisateur connecté|
|POST|`/api/favoris/:radioId`|Utilisateur connecté|
|DELETE|`/api/favoris/:radioId`|Utilisateur connecté|

### Upload

|Méthode|Endpoint|Accès|
|---|---|---|
|POST|`/api/upload/logo`|Admin|
|DELETE|`/api/upload/logo`|Admin|

### Notifications

|Méthode|Endpoint|Accès|
|---|---|---|
|GET|`/api/notifications`|Utilisateur connecté|
|POST|`/api/notifications/send`|Admin|
|PUT|`/api/notifications/:id/read`|Utilisateur connecté|

L'envoi automatique des notifications après publication ne doit pas dépendre d'un appel manuel du frontend.

## 9.3. Authentification des API

Chaque requête privée doit envoyer :

Authorization: Bearer FIREBASE_ID_TOKEN

Le backend doit :

1. Extraire le token.
    
2. Vérifier le token avec Firebase Admin SDK.
    
3. Récupérer l'UID.
    
4. Vérifier le rôle si l'opération nécessite un administrateur.
    
5. Exécuter la logique métier.
    

Ne jamais faire confiance à un UID ou à un rôle transmis uniquement dans le corps JSON.

---

# 10. Interface utilisateur Ionic Vue

## 10.1. Pages publiques

### LoginPage.vue

Fonctionnalités :

- Email.
    
- Mot de passe.
    
- Connexion.
    
- Lien mot de passe oublié.
    
- Redirection selon le rôle.
    

### RegisterPage.vue

Fonctionnalités :

- Nom.
    
- Email.
    
- Mot de passe.
    
- Confirmation du mot de passe.
    
- Création du compte.
    

## 10.2. Pages utilisateur

|Page|Fonction|
|---|---|
|HomePage.vue|Accueil|
|RadioListPage.vue|Toutes les radios|
|RadioDetailPage.vue|Détails d'une radio|
|PlayerPage.vue|Lecteur radio|
|FavoritesPage.vue|Radios favorites|
|SearchPage.vue|Recherche|
|NotificationsPage.vue|Historique des notifications|
|ProfilePage.vue|Profil utilisateur|

## 10.3. Pages administrateur

|Page|Fonction|
|---|---|
|AdminDashboardPage.vue|Tableau de bord|
|AdminRadioListPage.vue|Liste des radios|
|AdminRadioFormPage.vue|Ajouter ou modifier une radio|
|AdminRadioDetailPage.vue|Détails|
|AdminProfilePage.vue|Profil administrateur|

## 10.4. Navigation

Utilisateur :

Home
  |
  +-- Radios
  |     |
  |     +-- Détails
  |            |
  |            +-- Lecteur
  |
  +-- Favoris
  |
  +-- Recherche
  |
  +-- Notifications
  |
  +-- Profil

Administrateur :

Dashboard
  |
  +-- Radios
  |     |
  |     +-- Ajouter
  |     |
  |     +-- Modifier
  |     |
  |     +-- Supprimer
  |
  +-- Profil

Les routes doivent être protégées par des guards et le backend doit refaire les vérifications de sécurité.

---

# 11. Structure complète du projet

radio-live/
|
+-- public/
|
+-- src/
|   |
|   +-- assets/
|   |
|   +-- components/
|   |   +-- RadioCard.vue
|   |   +-- RadioPlayer.vue
|   |   +-- RadioHeader.vue
|   |   +-- LoadingComponent.vue
|   |   +-- EmptyState.vue
|   |   +-- NotificationCard.vue
|   |
|   +-- views/
|   |   |
|   |   +-- auth/
|   |   |   +-- LoginPage.vue
|   |   |   +-- RegisterPage.vue
|   |   |
|   |   +-- user/
|   |   |   +-- HomePage.vue
|   |   |   +-- RadioListPage.vue
|   |   |   +-- RadioDetailPage.vue
|   |   |   +-- PlayerPage.vue
|   |   |   +-- FavoritesPage.vue
|   |   |   +-- SearchPage.vue
|   |   |   +-- NotificationsPage.vue
|   |   |   +-- ProfilePage.vue
|   |   |
|   |   +-- admin/
|   |       +-- AdminDashboardPage.vue
|   |       +-- AdminRadioListPage.vue
|   |       +-- AdminRadioFormPage.vue
|   |       +-- AdminProfilePage.vue
|   |
|   +-- services/
|   |   +-- firebase.ts
|   |   +-- supabase.ts
|   |   +-- auth.service.ts
|   |   +-- api.service.ts
|   |   +-- radio.service.ts
|   |   +-- favoris.service.ts
|   |   +-- storage.service.ts
|   |   +-- notification.service.ts
|   |
|   +-- composables/
|   |   +-- useAuth.ts
|   |   +-- useRadio.ts
|   |   +-- usePlayer.ts
|   |   +-- useFavoris.ts
|   |   +-- useNotifications.ts
|   |
|   +-- stores/
|   |   +-- auth.store.ts
|   |   +-- player.store.ts
|   |
|   +-- router/
|   |   +-- index.ts
|   |
|   +-- types/
|   |   +-- User.ts
|   |   +-- Radio.ts
|   |   +-- Notification.ts
|   |
|   +-- theme/
|   |
|   +-- App.vue
|   +-- main.ts
|
+-- functions/
|   |
|   +-- src/
|       +-- index.ts
|       +-- config/
|       |   +-- firebase.ts
|       |
|       +-- middleware/
|       |   +-- auth.middleware.ts
|       |   +-- admin.middleware.ts
|       |
|       +-- radios/
|       |   +-- radios.controller.ts
|       |   +-- radios.service.ts
|       |
|       +-- favoris/
|       |   +-- favoris.controller.ts
|       |   +-- favoris.service.ts
|       |
|       +-- storage/
|       |   +-- storage.service.ts
|       |
|       +-- notifications/
|           +-- notifications.service.ts
|
+-- android/
|
+-- capacitor.config.ts
+-- firebase.json
+-- firestore.rules
+-- firestore.indexes.json
+-- .env
+-- .gitignore
+-- package.json
+-- README.md

---

# 12. Installation et initialisation

## 12.1. Prérequis

Installer ou vérifier :

node -v
npm -v
java -version

Installer Ionic CLI :

npm install -g @ionic/cli

Installer Firebase CLI :

npm install -g firebase-tools

Se connecter :

firebase login

## 12.2. Créer le projet Ionic

ionic start radio-live blank --type vue

Entrer dans le projet :

cd radio-live

Installer les dépendances :

npm install

## 12.3. Installer les bibliothèques

npm install firebase
npm install @supabase/supabase-js
npm install axios
npm install pinia
npm install @capacitor/push-notifications

## 12.4. Configurer Android

npm install @capacitor/android
npx cap add android

Après chaque compilation web :

npm run build
npx cap sync android

## 12.5. Initialiser Firebase

À la racine du projet :

firebase init

Sélectionner :

- Firestore.
    
- Functions.
    
- Emulators (facultatif).
    

Choisir le projet Firebase existant.

Pour Functions :

- TypeScript.
    
- ESLint facultatif.
    
- Installation des dépendances.
    

## 12.6. Initialiser Supabase

Créer un projet Supabase.

Créer le bucket :

radio-media

Récupérer :

- Project URL.
    
- Publishable key.
    

Configurer les secrets Supabase uniquement dans le backend pour les opérations privilégiées.

---

# 13. Configuration des variables d'environnement

## 13.1. Frontend Ionic

Fichier .env :

VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

VITE_API_URL=

Ces variables servent à initialiser les SDK frontend.

Les valeurs publiques ne remplacent pas les règles de sécurité.

Ne jamais placer dans ce fichier :

- Firebase Admin private key.
    
- Supabase Secret key.
    
- Supabase service_role key.
    
- Secrets de backend.
    

## 13.2. Backend Firebase

Utiliser Firebase Functions Secrets pour les secrets privés :

firebase functions:secrets:set SUPABASE_URL
firebase functions:secrets:set SUPABASE_SECRET_KEY

Le backend utilisera ces valeurs pour accéder à Supabase.

Ne pas utiliser les secrets frontend pour les opérations privilégiées.

---

# 14. Sécurité

La sécurité est indispensable car l'application possède un espace administrateur.

## 14.1. Authentification

- Toutes les opérations privées nécessitent un Firebase ID Token valide.
    
- Le backend vérifie le token.
    
- Les comptes désactivés ne peuvent pas accéder aux fonctionnalités privées.
    

## 14.2. Autorisation

- Seul un administrateur peut ajouter une radio.
    
- Seul un administrateur peut modifier une radio.
    
- Seul un administrateur peut supprimer une radio.
    
- Un utilisateur ne peut gérer que ses propres favoris.
    
- Un utilisateur ne peut pas modifier son rôle.
    

## 14.3. Firestore Rules

Exemple de base à adapter aux besoins exacts :

rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    function authenticated() {
      return request.auth != null;
    }

    function isAdmin() {
      return authenticated()
        && request.auth.token.admin == true;
    }

    match /users/{uid} {
      allow read: if authenticated()
        && request.auth.uid == uid;

      allow create: if authenticated()
        && request.auth.uid == uid;

      allow update: if authenticated()
        && request.auth.uid == uid
        && !request.resource.data.diff(resource.data)
          .affectedKeys().hasAny(['role']);

      allow delete: if false;

      match /favoris/{radioId} {
        allow read, write: if authenticated()
          && request.auth.uid == uid;
      }

      match /devices/{deviceId} {
        allow read, write: if authenticated()
          && request.auth.uid == uid;
      }
    }

    match /radios/{radioId} {
      allow read: if resource.data.actif == true
        || isAdmin();

      allow write: if isAdmin();
    }

    match /categories/{categoryId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /notifications/{notificationId} {
      allow read: if authenticated();
      allow write: if false;
    }
  }
}

Les écritures des notifications et des radios sensibles sont réalisées par le backend avec Firebase Admin SDK, qui contourne les règles Firestore. Il faut donc effectuer les contrôles d'accès dans le backend également.

Les règles doivent être testées avec Firebase Emulator Suite avant la mise en production.

## 14.4. Sécurité Supabase

- Bucket public uniquement si les logos doivent être accessibles sans authentification.
    
- Upload via backend authentifié.
    
- Vérification du rôle administrateur.
    
- Vérification du type MIME.
    
- Limitation de la taille.
    
- Noms de fichiers générés côté serveur.
    
- Pas de clé Secret dans Ionic.
    
- Pas de politique anonyme d'upload en production.
    

---

# 15. Tests

## 15.1. Tests d'authentification

- Inscription utilisateur.
    
- Connexion utilisateur.
    
- Connexion administrateur.
    
- Déconnexion.
    
- Mot de passe incorrect.
    
- Accès à une route protégée.
    
- Tentative d'accès utilisateur à une route admin.
    

## 15.2. Tests radios

- Ajouter une radio.
    
- Modifier une radio.
    
- Supprimer une radio.
    
- Charger la liste.
    
- Afficher les détails.
    
- Désactiver une radio.
    
- Vérifier une URL de streaming invalide.
    

## 15.3. Tests du lecteur

- Lecture MP3.
    
- Lecture HLS si prise en charge.
    
- Pause.
    
- Reprise.
    
- Erreur réseau.
    
- Arrêt lors du changement de radio.
    
- Lecture en arrière-plan sur Android.
    

## 15.4. Tests favoris

- Ajouter une radio.
    
- Supprimer une radio.
    
- Afficher les favoris.
    
- Empêcher les doublons.
    
- Vérifier l'isolation entre utilisateurs.
    

## 15.5. Tests notifications

- Enregistrement du token FCM.
    
- Publication d'une nouvelle radio.
    
- Réception de la notification.
    
- Ouverture de la radio depuis la notification.
    
- Gestion des tokens invalides.
    
- Réception en arrière-plan.
    
- Réception lorsque l'application est fermée.
    

---

# 16. Ordre de développement

Le développement sera réalisé par étapes.

|Phase|Travail|Résultat attendu|
|---|---|---|
|1|Création Ionic Vue|Projet fonctionnel|
|2|Configuration Firebase|Firebase connecté|
|3|Configuration Supabase|Storage connecté|
|4|Firebase Authentication|Login et inscription|
|5|Gestion des rôles|Admin et utilisateur|
|6|Backend Functions|API REST|
|7|Gestion des radios|CRUD complet|
|8|Upload Supabase|Logos enregistrés|
|9|Lecteur radio|Streaming fonctionnel|
|10|Favoris|Gestion des favoris|
|11|Notifications FCM|Push Android|
|12|Interface finale|Application complète|
|13|Tests Android|APK fonctionnel|

---

# 17. Résultat final attendu

L'application doit permettre le scénario suivant :

### Scénario administrateur

1. L'administrateur ouvre l'application.
    
2. Il se connecte.
    
3. Il accède au tableau de bord.
    
4. Il clique sur Ajouter une radio.
    
5. Il saisit le titre.
    
6. Il ajoute une description.
    
7. Il sélectionne une image.
    
8. Il saisit l'URL du streaming.
    
9. Il sélectionne une catégorie et un pays.
    
10. Il publie la radio.
    
11. Le backend vérifie ses droits.
    
12. L'image est stockée dans Supabase.
    
13. La radio est enregistrée dans Firestore.
    
14. Une notification est envoyée automatiquement.
    

### Scénario utilisateur

1. L'utilisateur ouvre l'application.
    
2. Il se connecte.
    
3. Il accède à la liste des radios.
    
4. Il consulte les radios disponibles.
    
5. Il sélectionne une radio.
    
6. Il écoute la radio en direct.
    
7. Il peut l'ajouter à ses favoris.
    
8. Il reçoit une notification lorsqu'une nouvelle radio est publiée.
    
9. Il clique sur la notification.
    
10. L'application ouvre directement la page de la radio.
    

---

# 18. Évolutions possibles

Après la première version, plusieurs fonctionnalités pourront être ajoutées :

- Recherche avancée.
    
- Classement des radios populaires.
    
- Historique des radios écoutées.
    
- Compteur d'auditeurs.
    
- Notifications ciblées.
    
- Programmation des annonces.
    
- Gestion des émissions.
    
- Gestion des animateurs.
    
- Podcasts.
    
- Mode sombre.
    
- Minuteur de sommeil.
    
- Recommandations personnalisées.
    

---

# 19. Documentation officielle

### Ionic et Capacitor

- [https://ionicframework.com/docs/vue/overview](https://ionicframework.com/docs/vue/overview)
    
- [https://capacitorjs.com/docs](https://capacitorjs.com/docs)
    

### Firebase

- [https://firebase.google.com/docs/auth](https://firebase.google.com/docs/auth)
    
- [https://firebase.google.com/docs/firestore](https://firebase.google.com/docs/firestore)
    
- [https://firebase.google.com/docs/functions](https://firebase.google.com/docs/functions)
    
- [https://firebase.google.com/docs/cloud-messaging](https://firebase.google.com/docs/cloud-messaging)
    
- [https://firebase.google.com/docs/admin/setup](https://firebase.google.com/docs/admin/setup)
    

### Supabase

- [https://supabase.com/docs/guides/storage](https://supabase.com/docs/guides/storage)
    
- [https://supabase.com/docs/reference/javascript/storage-from-upload](https://supabase.com/docs/reference/javascript/storage-from-upload)
    

### Vue

- [https://vuejs.org/guide/introduction.html](https://vuejs.org/guide/introduction.html)
    
- [https://router.vuejs.org/](https://router.vuejs.org/)
    
- [https://pinia.vuejs.org/](https://pinia.vuejs.org/)
    

---

*Fin du cahier des charges technique — Radio Live*
