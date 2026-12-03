<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/login" text="" />
        </ion-buttons>
        <ion-title>Inscription</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="app-content">
      <div class="app-glow" aria-hidden="true"></div>

      <div class="app-wrap auth">

        <section class="auth-hero">
          <div class="logo-tile" aria-hidden="true">
            <ion-icon :icon="radioOutline" />
          </div>
          <h1>Crée ton compte</h1>
          <p class="app-muted">Retrouve tes radios favorites partout.</p>
        </section>

        <ion-list lines="none" class="app-fields">
          <ion-item class="app-field">
            <ion-input
              v-model="nom"
              label="Nom"
              label-placement="stacked"
              autocomplete="name"
              enterkeyhint="next"
            />
          </ion-item>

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
              autocomplete="new-password"
              enterkeyhint="next"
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

          <ion-item class="app-field">
            <ion-input
              v-model="confirm"
              :type="showPassword ? 'text' : 'password'"
              label="Confirmer le mot de passe"
              label-placement="stacked"
              autocomplete="new-password"
              enterkeyhint="go"
              @keyup.enter="submit"
            />
          </ion-item>
        </ion-list>

        <p class="app-muted">6 caractères minimum.</p>
        <p v-if="error" class="error-text">{{ error }}</p>

        <ion-button expand="block" class="btn btn-primary" :disabled="loading" @click="submit">
          <ion-spinner v-if="loading" name="crescent" slot="start" />
          Créer mon compte
        </ion-button>
        <ion-button expand="block" fill="clear" class="btn btn-ghost" router-link="/login">
          Déjà un compte ? Se connecter
        </ion-button>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonContent, IonList, IonItem, IonInput, IonButton, IonIcon, IonSpinner,
} from '@ionic/vue';
import { radioOutline, eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { useAuthStore } from '@/stores/auth.store';
import { frError } from '@/services/auth.service';

const router = useRouter();
const auth = useAuthStore();
const nom = ref('');
const email = ref('');
const password = ref('');
const confirm = ref('');
const showPassword = ref(false);
const loading = ref(false);
const error = ref('');

async function submit() {
  error.value = '';
  if (!nom.value.trim() || !email.value.trim() || !password.value) return void (error.value = 'Tous les champs sont obligatoires.');
  if (password.value.length < 6) return void (error.value = 'Le mot de passe doit contenir au moins 6 caractères.');
  if (password.value !== confirm.value) return void (error.value = 'Les mots de passe ne correspondent pas.');
  loading.value = true;
  try {
    await auth.register(nom.value.trim(), email.value.trim(), password.value);
    router.replace('/tabs/home');
  } catch (e) {
    error.value = frError(e);
  } finally {
    loading.value = false;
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
