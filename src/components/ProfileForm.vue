<template>
  <div class="app-wrap">

    <!-- AVATAR -->
    <section class="profile-hero">
      <div class="avatar" aria-hidden="true">{{ initial }}</div>
      <h1>{{ nom.trim() || 'Mon profil' }}</h1>
      <p class="app-muted">{{ auth.user?.email ?? '' }}</p>
    </section>

    <!-- CHAMPS -->
    <ion-list lines="none" class="app-fields">
      <ion-item class="app-field">
        <ion-input
          v-model="nom"
          label="Nom"
          label-placement="stacked"
          autocomplete="name"
          enterkeyhint="done"
          @keyup.enter="save"
        />
      </ion-item>
      <ion-item class="app-field field-readonly">
        <ion-input
          :value="auth.user?.email ?? ''"
          label="Email"
          label-placement="stacked"
          readonly
        />
      </ion-item>
    </ion-list>

    <p v-if="error" class="error-text">{{ error }}</p>

    <!-- ACTIONS -->
    <ion-button expand="block" class="btn btn-primary" :disabled="saving" @click="save">
      <ion-spinner v-if="saving" name="crescent" slot="start" />
      Enregistrer
    </ion-button>
    <ion-button expand="block" fill="outline" class="btn btn-danger" @click="doLogout">
      <ion-icon slot="start" :icon="logOutOutline" />
      Se déconnecter
    </ion-button>

  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonList, IonItem, IonInput, IonButton, IonIcon, IonSpinner, toastController } from '@ionic/vue';
import { logOutOutline } from 'ionicons/icons';
import { useAuthStore } from '@/stores/auth.store';
import { usePlayerStore } from '@/stores/player.store';
import { updateProfile } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth as fbAuth, db } from '@/services/firebase';
import { apiError } from '@/services/api.service';

const auth = useAuthStore();
const player = usePlayerStore();
const router = useRouter();
const nom = ref(auth.user?.displayName ?? '');
const saving = ref(false);
const error = ref('');
const initial = computed(() => (nom.value || auth.user?.email || '?').trim().charAt(0).toUpperCase() || '?');

async function save() {
  error.value = '';
  if (!nom.value.trim()) {
    error.value = 'Le nom est obligatoire.';
    return;
  }
  saving.value = true;
  try {
    const n = nom.value.trim();
    // merge: true pour réparer les comptes admin créés manuellement sans doc users/{uid}.
    await setDoc(doc(db, 'users', fbAuth.currentUser!.uid), { nom: n, updatedAt: serverTimestamp() }, { merge: true });
    await updateProfile(fbAuth.currentUser!, { displayName: n });
    auth.setDisplayName(nom.value.trim());
    (await toastController.create({ message: 'Profil mis à jour', duration: 1800 })).present();
  } catch (e) {
    error.value = apiError(e);
  } finally {
    saving.value = false;
  }
}

async function doLogout() {
  player.stop();
  await auth.logout();
  router.replace('/login');
}
</script>

<style scoped>
.profile-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--sp-1);
}

.profile-hero .avatar {
  --size: 96px;
  margin-bottom: var(--sp-3);
}

.field-readonly ion-input {
  --color: var(--app-text-2);
}
</style>
