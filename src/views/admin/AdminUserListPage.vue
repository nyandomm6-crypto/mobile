<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button default-href="/admin" text="" /></ion-buttons>
        <ion-title>Utilisateurs</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="app-content">
      <div class="app-wrap">
        <ion-searchbar v-model="search" placeholder="Rechercher (nom ou email)" class="search" />

        <div class="chips">
          <ion-chip :outline="filter !== 'all'" :color="filter === 'all' ? 'primary' : 'medium'" @click="filter = 'all'">Tous</ion-chip>
          <ion-chip :outline="filter !== 'active'" :color="filter === 'active' ? 'success' : 'medium'" @click="filter = 'active'">Actifs</ion-chip>
          <ion-chip :outline="filter !== 'inactive'" :color="filter === 'inactive' ? 'warning' : 'medium'" @click="filter = 'inactive'">Désactivés</ion-chip>
          <ion-chip :outline="filter !== 'admin'" :color="filter === 'admin' ? 'tertiary' : 'medium'" @click="filter = 'admin'">Admins</ion-chip>
        </div>

        <p class="app-muted count">{{ filtered.length }} utilisateur(s)</p>
        <p v-if="actionError" class="error-text">{{ actionError }}</p>

        <LoadingComponent v-if="loading && !users.length" />
        <p v-else-if="error" class="error-text">{{ error }}</p>
        <EmptyState v-else-if="!filtered.length" message="Aucun utilisateur trouvé." />

        <ion-list v-else class="app-list" lines="none">
          <ion-item
            v-for="u in filtered"
            :key="u.uid"
            button
            detail
            lines="none"
            class="app-item user-item"
            @click="router.push(`/admin/users/${u.uid}`)"
          >
            <div slot="start" class="avatar" aria-hidden="true">{{ initials(u) }}</div>
            <ion-label>
              <h2>
                {{ u.nom || 'Sans nom' }}
                <ion-badge v-if="u.uid === auth.user?.uid" color="primary">Vous</ion-badge>
              </h2>
              <p>{{ u.email }}</p>
              <p class="meta">
                <ion-badge :color="u.role === 'admin' ? 'tertiary' : 'medium'">{{ u.role === 'admin' ? 'Admin' : 'Utilisateur' }}</ion-badge>
                <ion-badge :color="u.actif ? 'success' : 'warning'">{{ u.actif ? 'Actif' : 'Désactivé' }}</ion-badge>
              </p>
            </ion-label>

            <ion-button
              slot="end"
              fill="clear"
              class="btn-icon"
              :aria-label="u.actif ? 'Désactiver' : 'Activer'"
              :disabled="u.uid === auth.user?.uid || busyUid === u.uid"
              @click.stop="confirmToggleActive(u)"
            >
              <ion-icon slot="icon-only" :icon="u.actif ? personRemoveOutline : personAddOutline" />
            </ion-button>
            <ion-button
              slot="end"
              fill="clear"
              class="btn-icon"
              :aria-label="u.role === 'admin' ? 'Retirer admin' : 'Nommer admin'"
              :disabled="u.uid === auth.user?.uid || busyUid === u.uid"
              @click.stop="confirmToggleRole(u)"
            >
              <ion-icon slot="icon-only" :icon="u.role === 'admin' ? shieldOutline : shieldCheckmarkOutline" />
            </ion-button>
            <ion-button
              slot="end"
              fill="clear"
              class="btn-icon is-danger"
              aria-label="Supprimer le profil"
              :disabled="u.uid === auth.user?.uid || busyUid === u.uid"
              @click.stop="confirmDelete(u)"
            >
              <ion-icon slot="icon-only" :icon="trashOutline" />
            </ion-button>
          </ion-item>
        </ion-list>

        <p class="app-muted note">
          La suppression retire le profil Firestore. Le compte Firebase Auth (email/mot de passe) ne peut pas être supprimé sans Admin SDK côté serveur.
        </p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent,
  IonList, IonItem, IonLabel, IonBadge, IonButton, IonIcon, IonSearchbar, IonChip,
  alertController, toastController, onIonViewWillEnter,
} from '@ionic/vue';
import { personAddOutline, personRemoveOutline, shieldCheckmarkOutline, shieldOutline, trashOutline } from 'ionicons/icons';
import EmptyState from '@/components/EmptyState.vue';
import LoadingComponent from '@/components/LoadingComponent.vue';
import { useUsers } from '@/composables/useUsers';
import { userService } from '@/services/user.service';
import { useAuthStore } from '@/stores/auth.store';
import { apiError } from '@/services/api.service';
import type { UserProfile } from '@/types/User';

const router = useRouter();
const auth = useAuthStore();
const { users, loading, error, loadUsers } = useUsers();
const search = ref('');
const filter = ref<'all' | 'active' | 'inactive' | 'admin'>('all');
const busyUid = ref('');
const actionError = ref('');

onIonViewWillEnter(loadUsers);

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  return users.value.filter((u) => {
    if (filter.value === 'active' && !u.actif) return false;
    if (filter.value === 'inactive' && u.actif) return false;
    if (filter.value === 'admin' && u.role !== 'admin') return false;
    if (!q) return true;
    return (u.nom ?? '').toLowerCase().includes(q) || (u.email ?? '').toLowerCase().includes(q);
  });
});

function initials(u: UserProfile) {
  const base = (u.nom || u.email || '?').trim();
  return base.split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '?';
}

async function run(uid: string, fn: () => Promise<void>, ok: string) {
  busyUid.value = uid;
  actionError.value = '';
  try {
    await fn();
    (await toastController.create({ message: ok, duration: 2000, color: 'success' })).present();
  } catch (e) {
    actionError.value = apiError(e);
  } finally {
    busyUid.value = '';
  }
}

async function confirmToggleActive(u: UserProfile) {
  const next = !u.actif;
  const alert = await alertController.create({
    header: next ? 'Activer le compte ?' : 'Désactiver le compte ?',
    message: next
      ? `« ${u.nom || u.email} » pourra se reconnecter à l'application.`
      : `« ${u.nom || u.email} » sera marqué désactivé. S'il est déjà connecté, il sera déconnecté à la prochaine vérification.`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: next ? 'Activer' : 'Désactiver', handler: () => run(u.uid, () => userService.setActif(u.uid, next), next ? 'Compte activé.' : 'Compte désactivé.') },
    ],
  });
  await alert.present();
}

async function confirmToggleRole(u: UserProfile) {
  const next = u.role === 'admin' ? 'user' : 'admin';
  const alert = await alertController.create({
    header: next === 'admin' ? 'Nommer administrateur ?' : 'Retirer le rôle admin ?',
    message: next === 'admin'
      ? `« ${u.nom || u.email} » pourra accéder aux pages d'administration.`
      : `« ${u.nom || u.email} » n'aura plus accès aux pages d'administration.`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Confirmer', handler: () => run(u.uid, () => userService.setRole(u.uid, next), 'Rôle mis à jour.') },
    ],
  });
  await alert.present();
}

async function confirmDelete(u: UserProfile) {
  const alert = await alertController.create({
    header: 'Supprimer le profil ?',
    message: `Le profil Firestore de « ${u.nom || u.email} » sera supprimé. Le compte Firebase Auth ne sera pas supprimé sans Admin SDK.`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Supprimer', role: 'destructive', handler: () => run(u.uid, () => userService.removeProfile(u.uid), 'Profil supprimé.') },
    ],
  });
  await alert.present();
}
</script>

<style scoped>
.search { padding: 0; margin-bottom: var(--sp-2); }
.chips { display: flex; flex-wrap: wrap; gap: var(--sp-2); margin-bottom: var(--sp-2); }
.count { margin: 0 0 var(--sp-3); }
.user-item { --min-height: 72px; }
.avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: rgba(var(--ion-color-primary-rgb), 0.18);
  color: var(--ion-color-primary);
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 13px;
  margin-right: var(--sp-2);
}
.meta { display: flex; gap: 6px; margin-top: 4px; }
.note { margin-top: var(--sp-4); font-size: var(--fs-xs); }
ion-badge { vertical-align: middle; }
</style>
