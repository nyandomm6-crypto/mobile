<template>
  <ion-page>
    <ion-content class="auth-content" :scroll-y="true">
      <div class="auth-bg" aria-hidden="true"></div>

      <div class="auth-wrap">

        <!-- LOGO -->
        <section class="brand-hero">
          <div class="logo" aria-hidden="true">
            <ion-icon :icon="radioOutline" />
          </div>
          <h1>Radio Live</h1>
          <p>Toutes tes radios, en direct.</p>
        </section>

        <!-- FORMULAIRE -->
        <ion-list lines="none" class="fields">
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
              autocomplete="current-password"
              enterkeyhint="go"
              @keyup.enter="submit"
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
        </ion-list>

        <p v-if="error" class="message error-text">{{ error }}</p>
        <p v-if="info" class="message info-text">{{ info }}</p>

        <!-- ACTIONS -->
        <div class="actions">
          <ion-button expand="block" shape="round" size="large" class="primary-button" :disabled="loading" @click="submit">
            <ion-spinner v-if="loading" name="crescent" slot="start" />
            Se connecter
          </ion-button>

          <ion-button expand="block" fill="clear" size="small" class="link-button" @click="forgot">
            Mot de passe oublié ?
          </ion-button>
        </div>

        <div class="divider"><span>ou</span></div>

        <ion-button expand="block" shape="round" fill="outline" class="secondary-button" router-link="/register">
          Créer un compte
        </ion-button>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonContent, IonList, IonItem, IonInput, IonButton, IonIcon, IonSpinner } from '@ionic/vue';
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
/* ============ THÈME ============ */
.auth-content {
  --green: #1ed760;
  --muted: #aaa;
  --background: #121212;
  color: #fff;
}

/* Lueur d'ambiance en haut, aux couleurs de la pochette */
.auth-bg {
  position: absolute;
  inset: 0 0 auto 0;
  height: 55%;
  background:
    radial-gradient(60% 70% at 50% 0%, rgba(242, 166, 90, 0.38), transparent 70%),
    radial-gradient(50% 60% at 85% 10%, rgba(185, 87, 80, 0.28), transparent 70%);
  pointer-events: none;
}

.auth-wrap {
  position: relative;
  min-height: 100%;
  max-width: 440px;
  margin: 0 auto;
  box-sizing: border-box;
  padding:
    max(24px, env(safe-area-inset-top))
    max(24px, env(safe-area-inset-right))
    max(24px, env(safe-area-inset-bottom))
    max(24px, env(safe-area-inset-left));

  display: flex;
  flex-direction: column;
  justify-content: center;
}

/* ============ LOGO ============ */
.brand-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin: clamp(8px, 4dvh, 40px) 0 clamp(20px, 4dvh, 36px);
}

.logo {
  width: clamp(76px, 12dvh, 96px);
  aspect-ratio: 1;
  border-radius: 24px;
  display: grid;
  place-items: center;
  font-size: clamp(40px, 6.5dvh, 52px);
  color: #fff;
  background: linear-gradient(145deg, #f2a65a, #b95750 50%, #281c3c);
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.5), 0 0 40px rgba(242, 166, 90, 0.25);
}

.brand-hero h1 {
  margin: 18px 0 4px;
  font-size: clamp(1.7rem, 7vw, 2.1rem);
  font-weight: 800;
  letter-spacing: 0.3px;
}

.brand-hero p {
  margin: 0;
  font-size: 0.95rem;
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
.message {
  margin: 12px 4px 0;
  font-size: 0.88rem;
  line-height: 1.35;
}

.error-text {
  color: #ff6b6b;
}

.info-text {
  color: var(--green);
}

/* ============ ACTIONS ============ */
.actions {
  margin-top: 22px;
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
  margin: 6px 0 0;
  text-transform: none;
  font-weight: 600;
}

.divider {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 12px 0;
  font-size: 0.8rem;
  color: #777;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: rgba(255, 255, 255, 0.12);
}

.secondary-button {
  --color: #fff;
  --border-color: rgba(255, 255, 255, 0.35);
  --border-width: 1px;
  margin: 0;
  font-weight: 600;
  text-transform: none;
}

/* ============ ÉCRANS COURTS / PAYSAGE ============ */
@media (max-height: 640px) {
  .brand-hero {
    margin: 4px 0 16px;
  }

  .brand-hero p {
    display: none;
  }
}
</style>