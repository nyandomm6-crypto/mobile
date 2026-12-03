<template>
  <div class="profile">

    <!-- AVATAR -->
    <section class="profile-hero">
      <div class="avatar" aria-hidden="true">{{ initial }}</div>
      <h2>{{ nom.trim() || 'Mon profil' }}</h2>
      <p>{{ auth.user?.email ?? '' }}</p>
    </section>

    <!-- CHAMPS -->
    <ion-list lines="none" class="fields">
      <ion-item class="field">
        <ion-input
          v-model="nom"
          label="Nom"
          label-placement="stacked"
          autocomplete="name"
          enterkeyhint="done"
          @keyup.enter="save"
        />
      </ion-item>
      <ion-item class="field field-readonly">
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
    <div class="actions">
      <ion-button expand="block" shape="round" class="save-button" :disabled="saving" @click="save">
        <ion-spinner v-if="saving" name="crescent" slot="start" />
        Enregistrer
      </ion-button>

      <ion-button expand="block" shape="round" fill="outline" class="logout-button" @click="doLogout">
        <ion-icon slot="start" :icon="logOutOutline" />
        Se déconnecter
      </ion-button>
    </div>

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
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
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
    await updateDoc(doc(db, 'users', fbAuth.currentUser!.uid), { nom: n, updatedAt: serverTimestamp() });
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
.profile {
  --green: #1ed760;
  --muted: #aaa;

  max-width: 480px;
  margin: 0 auto;
  padding:
    16px
    max(20px, env(safe-area-inset-right))
    max(24px, env(safe-area-inset-bottom))
    max(20px, env(safe-area-inset-left));
  box-sizing: border-box;
  color: #fff;
}

/* ============ EN-TÊTE ============ */
.profile-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4px;
  margin: 8px 0 24px;
}

.avatar {
  width: clamp(84px, 24vw, 108px);
  aspect-ratio: 1;
  border-radius: 50%;
  display: grid;
  place-items: center;
  margin-bottom: 10px;
  font-size: clamp(2rem, 9vw, 2.8rem);
  font-weight: 800;
  color: #fff;
  background: linear-gradient(145deg, #f2a65a, #b95750 55%, #281c3c);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.5);
}

.profile-hero h2 {
  max-width: 100%;
  margin: 0;
  font-size: clamp(1.2rem, 5vw, 1.5rem);
  font-weight: 800;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-hero p {
  max-width: 100%;
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ============ CHAMPS ============ */
.fields {
  padding: 0;
  background: transparent;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field {
  --background: #1c1c1c;
  --color: #fff;
  --border-radius: 14px;
  --padding-start: 16px;
  --inner-padding-end: 16px;
  --min-height: 64px;
  border-radius: 14px;
  overflow: hidden;
}

.field ion-input {
  --color: #fff;
  --placeholder-color: #777;
  --highlight-color-focused: var(--green);
  color: #fff;
}

.field:focus-within {
  box-shadow: inset 0 0 0 1.5px var(--green);
}

.field-readonly ion-input {
  --color: var(--muted);
  opacity: 0.8;
}

.error-text {
  margin: 12px 4px 0;
  font-size: 0.85rem;
  color: #ff6b6b;
}

/* ============ ACTIONS ============ */
.actions {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.save-button {
  --background: var(--green);
  --background-activated: #19b84f;
  --color: #000;
  --box-shadow: 0 10px 28px rgba(30, 215, 96, 0.25);
  margin: 0;
  font-weight: 800;
  text-transform: none;
}

.logout-button {
  --color: #ff6b6b;
  --border-color: rgba(255, 107, 107, 0.45);
  --border-width: 1px;
  margin: 8px 0 0;
  font-weight: 600;
  text-transform: none;
}
</style>