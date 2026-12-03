<template>
  <ion-page>
    <ion-header class="ion-no-border auth-header">
      <ion-toolbar class="auth-toolbar">
        <ion-buttons slot="start">
          <ion-back-button default-href="/login" text="" />
        </ion-buttons>
        <ion-title>
          <span class="toolbar-kicker">INSCRIPTION</span>
        </ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="auth-content" :scroll-y="true">
      <div class="auth-bg" aria-hidden="true"></div>

      <div class="auth-wrap">

        <!-- TITRE -->
        <section class="hero">
          <div class="logo" aria-hidden="true">
            <ion-icon :icon="radioOutline" />
          </div>
          <h1>Crée ton compte</h1>
          <p>Retrouve tes radios favorites partout.</p>
        </section>

        <!-- FORMULAIRE -->
        <ion-list lines="none" class="fields">
          <ion-item class="field">
            <ion-input
              v-model="nom"
              label="Nom"
              label-placement="stacked"
              autocomplete="name"
              enterkeyhint="next"
            />
          </ion-item>

          <ion-item class="field">
            <ion-input
              v-model="email"
              type="email"
              label="Email"
              label-placement="stacked"
              autocomplete="email"
              enterkeyhint="next"
            />
          </ion-item>

          <ion-item class="field">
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
              class="eye-button"
              :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
              @click="showPassword = !showPassword"
            >
              <ion-icon slot="icon-only" :icon="showPassword ? eyeOffOutline : eyeOutline" />
            </ion-button>
          </ion-item>

          <ion-item class="field">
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

        <p class="hint">6 caractères minimum.</p>
        <p v-if="error" class="message error-text">{{ error }}</p>

        <!-- ACTIONS -->
        <div class="actions">
          <ion-button expand="block" shape="round" size="large" class="primary-button" :disabled="loading" @click="submit">
            <ion-spinner v-if="loading" name="crescent" slot="start" />
            Créer mon compte
          </ion-button>

          <ion-button expand="block" fill="clear" size="small" class="link-button" router-link="/login">
            Déjà un compte ? Se connecter
          </ion-button>
        </div>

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
/* ============ THÈME ============ */
.auth-header,
.auth-toolbar,
.auth-content {
  --green: #1ed760;
  --muted: #aaa;
}

/* ============ BARRE DU HAUT ============ */
.auth-toolbar {
  --background: #121212;
  --color: #fff;
  --border-width: 0;
  --min-height: 52px;
  padding-top: env(safe-area-inset-top);
}

.auth-toolbar ion-back-button {
  --color: #fff;
  --icon-font-size: 24px;
}

.auth-toolbar ion-title {
  padding: 0;
  text-align: center;
}

.toolbar-kicker {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2px;
  color: var(--muted);
}

/* ============ PAGE ============ */
.auth-content {
  --background: #121212;
  color: #fff;
}

.auth-bg {
  position: absolute;
  inset: 0 0 auto 0;
  height: 45%;
  background:
    radial-gradient(60% 70% at 50% 0%, rgba(242, 166, 90, 0.3), transparent 70%),
    radial-gradient(50% 60% at 85% 10%, rgba(185, 87, 80, 0.22), transparent 70%);
  pointer-events: none;
}

.auth-wrap {
  position: relative;
  min-height: 100%;
  max-width: 440px;
  margin: 0 auto;
  box-sizing: border-box;
  padding:
    8px
    max(24px, env(safe-area-inset-right))
    max(24px, env(safe-area-inset-bottom))
    max(24px, env(safe-area-inset-left));

  display: flex;
  flex-direction: column;
  justify-content: center;
}

/* ============ TITRE ============ */
.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin: 0 0 clamp(16px, 3dvh, 28px);
}

.logo {
  width: clamp(56px, 9dvh, 72px);
  aspect-ratio: 1;
  border-radius: 18px;
  display: grid;
  place-items: center;
  font-size: clamp(30px, 5dvh, 38px);
  color: #fff;
  background: linear-gradient(145deg, #f2a65a, #b95750 50%, #281c3c);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.5), 0 0 32px rgba(242, 166, 90, 0.22);
}

.hero h1 {
  margin: 14px 0 4px;
  font-size: clamp(1.45rem, 6vw, 1.8rem);
  font-weight: 800;
}

.hero p {
  margin: 0;
  font-size: 0.92rem;
  color: var(--muted);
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
  --inner-padding-end: 8px;
  --min-height: 64px;
  border-radius: 14px;
  overflow: hidden;
}

.field ion-input {
  --color: #fff;
  --highlight-color-focused: var(--green);
  color: #fff;
}

.field:focus-within {
  box-shadow: inset 0 0 0 1.5px var(--green);
}

.eye-button {
  --color: var(--muted);
  --padding-start: 8px;
  --padding-end: 8px;
  margin: 0;
  align-self: center;
}

.eye-button ion-icon {
  font-size: 22px;
}

/* ============ MESSAGES ============ */
.hint {
  margin: 10px 4px 0;
  font-size: 0.8rem;
  color: #777;
}

.message {
  margin: 8px 4px 0;
  font-size: 0.88rem;
  line-height: 1.35;
}

.error-text {
  color: #ff6b6b;
}

/* ============ ACTIONS ============ */
.actions {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.primary-button {
  --background: var(--green);
  --background-activated: #19b84f;
  --color: #000;
  --box-shadow: 0 10px 28px rgba(30, 215, 96, 0.28);
  margin: 0;
  font-weight: 800;
  text-transform: none;
}

.link-button {
  --color: var(--muted);
  margin: 8px 0 0;
  text-transform: none;
  font-weight: 600;
}

/* ============ ÉCRANS COURTS ============ */
@media (max-height: 700px) {
  .hero p {
    display: none;
  }

  .logo {
    display: none;
  }

  .hero h1 {
    margin-top: 0;
  }
}
</style>