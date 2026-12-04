<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button default-href="/admin/users" text="" /></ion-buttons>
        <ion-title>Détail utilisateur</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="app-content">
      <div class="app-wrap">
        <LoadingComponent v-if="loading" />
        <p v-else-if="error" class="error-text">{{ error }}</p>
        <EmptyState v-else-if="!user" message="Utilisateur introuvable." />

        <template v-else>
          <section class="hero">
            <div class="avatar" aria-hidden="true">{{ initials }}</div>
            <h1>{{ user.nom || 'Sans nom' }}</h1>
            <p class="app-muted">{{ user.email || 'Email non renseigné' }}</p>
            <div class="badges">
              <ion-badge :color="user.role === 'admin' ? 'tertiary' : 'medium'">{{ user.role === 'admin' ? 'Admin' : 'Utilisateur' }}</ion-badge>
              <ion-badge :color="user.actif ? 'success' : 'warning'">{{ user.actif ? 'Actif' : 'Désactivé' }}</ion-badge>
              <ion-badge v-if="isMe" color="primary">Vous</ion-badge>
            </div>
          </section>

          <ion-card class="app-card info-card">
            <ion-card-header><ion-card-title>Informations</ion-card-title></ion-card-header>
            <ion-list lines="none" class="info-list">
              <ion-item lines="none"><ion-label><p>UID</p><h3 class="mono">{{ user.uid }}</h3></ion-label></ion-item>
              <ion-item lines="none"><ion-label><p>Nom</p><h3>{{ user.nom || '—' }}</h3></ion-label></ion-item>
              <ion-item lines="none"><ion-label><p>Email</p><h3>{{ user.email || '—' }}</h3></ion-label></ion-item>
              <ion-item lines="none"><ion-label><p>Rôle</p><h3>{{ user.role }}</h3></ion-label></ion-item>
              <ion-item lines="none"><ion-label><p>Statut</p><h3>{{ user.actif ? 'Actif' : 'Désactivé' }}</h3></ion-label></ion-item>
              <ion-item lines="none"><ion-label><p>Créé le</p><h3>{{ fmt(user.createdAt) }}</h3></ion-label></ion-item>
              <ion-item lines="none"><ion-label><p>Mis à jour</p><h3>{{ fmt(user.updatedAt) }}</h3></ion-label></ion-item>
              <ion-item lines="none" v-if="user.photoURL"><ion-label><p>Photo URL</p><h3 class="mono wrap">{{ user.photoURL }}</h3></ion-label></ion-item>
            </ion-list>
          </ion-card>

          <ion-card class="app-card info-card">
            <ion-card-header>
              <ion-card-title>Activité</ion-card-title>
              <ion-card-subtitle>Données lisibles selon les règles Firestore</ion-card-subtitle>
            </ion-card-header>
            <div class="stats">
              <div class="stat"><strong>{{ stats?.favoris ?? '—' }}</strong><span>Favoris</span></div>
              <div class="stat"><strong>{{ stats?.devices ?? '—' }}</strong><span>Appareils</span></div>
              <div class="stat"><strong>{{ stats?.notificationReads ?? '—' }}</strong><span>Notifs lues</span></div>
            </div>
            <p v-if="statsError" class="app-muted stats-note">{{ statsError }}</p>
          </ion-card>

          <p v-if="actionError" class="error-text">{{ actionError }}</p>

          <ion-button expand="block" fill="outline" class="btn btn-outline" :disabled="isMe || busy" @click="confirmToggleActive">
            <ion-icon slot="start" :icon="user.actif ? personRemoveOutline : personAddOutline" />
            {{ user.actif ? 'Désactiver le compte' : 'Activer le compte' }}
          </ion-button>

          <ion-button expand="block" fill="outline" class="btn btn-outline" :disabled="isMe || busy" @click="confirmToggleRole">
            <ion-icon slot="start" :icon="user.role === 'admin' ? shieldOutline : shieldCheckmarkOutline" />
            {{ user.role === 'admin' ? 'Retirer le rôle admin' : 'Nommer administrateur' }}
          </ion-button>

          <ion-button expand="block" fill="outline" class="btn btn-outline" @click="copyUid">
            <ion-icon slot="start" :icon="copyOutline" />
            Copier l'UID
          </ion-button>

          <ion-button expand="block" fill="outline" class="btn btn-danger" :disabled="isMe || busy" @click="confirmDelete">
            <ion-icon slot="start" :icon="trashOutline" />
            Supprimer le profil Firestore
          </ion-button>

          <p class="app-muted note">
            La suppression retire uniquement le document Firestore. Le compte Firebase Auth et les sous-collections peuvent nécessiter un traitement côté serveur (Admin SDK).
          </p>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent,
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonList, IonItem, IonLabel,
  IonBadge, IonButton, IonIcon, alertController, toastController, onIonViewWillEnter, onIonViewWillLeave,
} from '@ionic/vue';
import { copyOutline, personAddOutline, personRemoveOutline, shieldCheckmarkOutline, shieldOutline, trashOutline } from 'ionicons/icons';
import type { Unsubscribe } from 'firebase/firestore';
import LoadingComponent from '@/components/LoadingComponent.vue';
import EmptyState from '@/components/EmptyState.vue';
import { userService, type UserStats } from '@/services/user.service';
import { useAuthStore } from '@/stores/auth.store';
import { apiError } from '@/services/api.service';
import type { UserProfile } from '@/types/User';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const user = ref<UserProfile | null>(null);
const loading = ref(true);
const error = ref('');
const actionError = ref('');
const busy = ref(false);
const stats = ref<UserStats | null>(null);
const statsError = ref('');
let unsub: Unsubscribe | null = null;

const isMe = computed(() => !!user.value && user.value.uid === auth.user?.uid);
const initials = computed(() => {
  const base = (user.value?.nom || user.value?.email || '?').trim();
  return base.split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '?';
});

function fmt(v?: string) {
  if (!v) return '—';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleString('fr-FR');
}

async function loadStats(uid: string) {
  stats.value = null;
  statsError.value = '';
  try {
    stats.value = await userService.getStats(uid);
  } catch (e) {
    statsError.value = 'Statistiques indisponibles (permissions Firestore ou données absentes).';
  }
}

onIonViewWillEnter(() => {
  const uid = String(route.params.uid ?? '');
  loading.value = true;
  error.value = '';
  actionError.value = '';
  user.value = null;
  unsub?.();
  unsub = userService.watchById(
    uid,
    (u) => {
      user.value = u;
      loading.value = false;
      if (!u) error.value = 'Utilisateur introuvable.';
    },
    (e) => {
      error.value = apiError(e);
      loading.value = false;
    },
  );
  void loadStats(uid);
});

onIonViewWillLeave(() => { unsub?.(); unsub = null; });

async function run(fn: () => Promise<void>, ok: string, after?: () => void) {
  if (!user.value) return;
  busy.value = true;
  actionError.value = '';
  try {
    await fn();
    (await toastController.create({ message: ok, duration: 2000, color: 'success' })).present();
    after?.();
  } catch (e) {
    actionError.value = apiError(e);
  } finally {
    busy.value = false;
  }
}

async function confirmToggleActive() {
  if (!user.value) return;
  const u = user.value;
  const next = !u.actif;
  const alert = await alertController.create({
    header: next ? 'Activer le compte ?' : 'Désactiver le compte ?',
    message: next ? `« ${u.nom || u.email} » pourra se reconnecter.` : `« ${u.nom || u.email} » sera marqué désactivé.`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: next ? 'Activer' : 'Désactiver', handler: () => run(() => userService.setActif(u.uid, next), next ? 'Compte activé.' : 'Compte désactivé.') },
    ],
  });
  await alert.present();
}

async function confirmToggleRole() {
  if (!user.value) return;
  const u = user.value;
  const next = u.role === 'admin' ? 'user' : 'admin';
  const alert = await alertController.create({
    header: next === 'admin' ? 'Nommer administrateur ?' : 'Retirer le rôle admin ?',
    message: next === 'admin' ? `« ${u.nom || u.email} » aura accès à l'administration.` : `« ${u.nom || u.email} » perdra l'accès admin.`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Confirmer', handler: () => run(() => userService.setRole(u.uid, next), 'Rôle mis à jour.') },
    ],
  });
  await alert.present();
}

async function confirmDelete() {
  if (!user.value) return;
  const u = user.value;
  const alert = await alertController.create({
    header: 'Supprimer le profil ?',
    message: `Le profil Firestore de « ${u.nom || u.email} » sera supprimé. Le compte Firebase Auth ne sera pas supprimé sans Admin SDK.`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Supprimer', role: 'destructive', handler: () => run(() => userService.removeProfile(u.uid), 'Profil supprimé.', () => router.replace('/admin/users')) },
    ],
  });
  await alert.present();
}

async function copyUid() {
  if (!user.value) return;
  try {
    await navigator.clipboard.writeText(user.value.uid);
    (await toastController.create({ message: 'UID copié', duration: 1500 })).present();
  } catch {
    (await toastController.create({ message: user.value.uid, duration: 3000 })).present();
  }
}
</script>

<style scoped>
.hero { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; margin-bottom: var(--sp-4); }
.avatar {
  width: 88px; height: 88px; border-radius: 50%;
  background: rgba(var(--ion-color-primary-rgb), 0.18);
  color: var(--ion-color-primary);
  display: grid; place-items: center; font-weight: 800; font-size: 28px;
}
.hero h1 { margin: 0; font-size: 24px; }
.badges { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-top: 4px; }
.info-card { margin-bottom: var(--sp-4); }
.info-list ion-item { --padding-start: 0; --inner-padding-end: 0; --min-height: 56px; }
.info-list p { margin: 0 0 2px; color: var(--app-text-2); font-size: var(--fs-xs); }
.info-list h3 { margin: 0; font-size: var(--fs-sm); color: var(--app-text); font-weight: 600; }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; word-break: break-all; }
.wrap { word-break: break-all; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--sp-3); padding: 0 var(--sp-4) var(--sp-4); }
.stat { text-align: center; padding: var(--sp-3); border-radius: var(--radius-md); background: rgba(255,255,255,0.04); }
.stat strong { display: block; font-size: 20px; color: var(--app-text); }
.stat span { color: var(--app-text-2); font-size: var(--fs-xs); }
.stats-note, .note { font-size: var(--fs-xs); padding: 0 var(--sp-4) var(--sp-4); margin: 0; }
.note { padding: 0; margin-top: var(--sp-3); }
</style>
