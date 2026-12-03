<template>
  <ion-page>
    <ion-content class="app-content">
      <div class="app-glow" aria-hidden="true"></div>

      <div class="app-wrap auth">

        <section class="auth-hero">
          <div class="logo-tile" aria-hidden="true">
            <ion-icon :icon="radioOutline" />
          </div>
          <h1>Radio Live</h1>
          <p class="app-muted">Toutes tes radios, en direct.</p>
        </section>

        <ion-list lines="none" class="app-fields">
          <ion-item class="app-field">
            <ion-input
              v-model="email"
              type="email"
              label="Email"
              label-placement="stacked"
              autocomplete="email"
              enterkeyhint="next"
            />
          </ion-item>

          <ion-item class="app-field">
            <ion-input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              label="Mot de passe"
              label-placement="stacked"
              autocomplete="current-password"
              enterkeyhint="go"
              @keyup.enter="submit"
            />
            <ion-button
              slot="end"
              fill="clear"
              class="btn-icon"
              :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
              @click="showPassword = !showPassword"
            >
              <ion-icon slot="icon-only" :icon="showPassword ? eyeOffOutline : eyeOutline" />
            </ion-button>
          </ion-item>
        </ion-list>

        <p v-if="error" class="error-text">{{ error }}</p>
        <p v-if="info" class="info-text">{{ info }}</p>

        <ion-button expand="block" class="btn btn-primary" :disabled="loading" @click="submit">
          <ion-spinner v-if="loading" name="crescent" slot="start" />
          Se connecter
        </ion-button>
        <ion-button expand="block" fill="outline" class="btn btn-outline" router-link="/register">
          Créer un compte
        </ion-button>
        <ion-button expand="block" fill="clear" class="btn btn-ghost" @click="forgot">
          Mot de passe oublié ?
        </ion-button>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonContent, IonList, IonItem, IonInput, IonButton, IonIcon, IonSpinner, onIonViewWillEnter } from '@ionic/vue';
import { radioOutline, eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { useAuthStore } from '@/stores/auth.store';
import { frError, resetPassword } from '@/services/auth.service';

const router = useRouter();
const auth = useAuthStore();
const email = ref('');
const password = ref('');
const showPassword = ref(false);
const loading = ref(false);
const error = ref('');
const info = ref('');

onIonViewWillEnter(() => {
  if (auth.disabled) {
    error.value = 'Votre compte a été désactivé. Contactez un administrateur.';
    auth.disabled = false;
  }
});

async function submit() {
  error.value = info.value = '';
  if (!email.value || !password.value) {
    error.value = 'Renseignez votre email et votre mot de passe.';
    return;
  }
  loading.value = true;
  try {
    await auth.login(email.value.trim(), password.value);
    router.replace(auth.isAdmin ? '/admin' : '/tabs/home');
  } catch (e) {
    error.value = frError(e);
  } finally {
    loading.value = false;
  }
}

async function forgot() {
  error.value = info.value = '';
  if (!email.value) {
    error.value = 'Saisissez votre email ci-dessus puis réessayez.';
    return;
  }
  try {
    await resetPassword(email.value.trim());
    info.value = 'Email de réinitialisation envoyé.';
  } catch (e) {
    error.value = frError(e);
  }
}
</script>

<style scoped>
.auth {
  min-height: 100%;
  justify-content: center;
  position: relative;
}

.auth-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--sp-2);
  margin-bottom: var(--sp-2);
}

.auth-hero .logo-tile {
  margin-bottom: var(--sp-2);
}
</style>
