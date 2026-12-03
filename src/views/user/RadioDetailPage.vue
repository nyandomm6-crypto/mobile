<template>
  <ion-page>
    <ion-header class="ion-no-border detail-header">
      <ion-toolbar class="detail-toolbar">
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/home" text="" />
        </ion-buttons>
        <ion-title>
          <span class="toolbar-kicker">RADIO</span>
        </ion-title>
        <ion-buttons v-if="radio" slot="end">
          <ion-button
            :aria-label="isFavorite(radio.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'"
            @click="toggleFav"
          >
            <ion-icon
              slot="icon-only"
              :icon="isFavorite(radio.id) ? heart : heartOutline"
              :color="isFavorite(radio.id) ? 'success' : 'light'"
            />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="detail-content">
      <LoadingComponent v-if="loading" />
      <p v-else-if="error" class="error-text">{{ error }}</p>

      <div v-else-if="radio" class="detail-stage">

        <!-- Fond flouté -->
        <img
          v-if="radio.imageUrl"
          class="detail-backdrop"
          :src="radio.imageUrl"
          alt=""
          aria-hidden="true"
        />
        <div class="detail-overlay" aria-hidden="true"></div>

        <div class="detail-layout">

          <!-- POCHETTE -->
          <div class="cover-wrap">
            <img
              v-if="radio.imageUrl"
              class="cover"
              :src="radio.imageUrl"
              :alt="radio.titre"
            />
            <div v-else class="cover cover-fallback" aria-hidden="true">
              <ion-icon :icon="radioOutline" />
            </div>
          </div>

          <!-- TITRE + INFOS -->
          <div class="info">
            <h1>{{ radio.titre }}</h1>

            <div class="chips">
              <span v-if="radio.pays" class="chip">
                <ion-icon :icon="locationOutline" />{{ radio.pays }}
              </span>
              <span v-if="categoryName(radio.categorieId)" class="chip">
                <ion-icon :icon="musicalNotesOutline" />{{ categoryName(radio.categorieId) }}
              </span>
            </div>

            <p v-if="radio.description" class="description">{{ radio.description }}</p>
          </div>

          <!-- ACTION -->
          <div class="actions">
            <ion-button class="listen-button" expand="block" shape="round" size="large" @click="listen">
              <ion-icon slot="start" :icon="play" />
              Écouter en direct
            </ion-button>
          </div>

        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonButton, IonIcon, IonContent, onIonViewWillEnter,
} from '@ionic/vue';
import {
  heart, heartOutline, play, radioOutline, locationOutline, musicalNotesOutline,
} from 'ionicons/icons';
import LoadingComponent from '@/components/LoadingComponent.vue';
import { radioService } from '@/services/radio.service';
import { apiError } from '@/services/api.service';
import { useRadio } from '@/composables/useRadio';
import { useFavoris } from '@/composables/useFavoris';
import { usePlayerStore } from '@/stores/player.store';
import type { Radio } from '@/types/Radio';

const route = useRoute();
const router = useRouter();
const player = usePlayerStore();
const { categoryName, loadCategories } = useRadio();
const { loadFavoris, isFavorite, toggleFavorite } = useFavoris();
const radio = ref<Radio | null>(null);
const loading = ref(true);
const error = ref('');

onIonViewWillEnter(async () => {
  loading.value = true;
  error.value = '';
  try {
    const id = route.params.id as string;
    [radio.value] = await Promise.all([radioService.get(id), loadCategories(), loadFavoris()]);
  } catch (e) {
    error.value = apiError(e);
  } finally {
    loading.value = false;
  }
});

const toggleFav = () => radio.value && toggleFavorite(radio.value).catch(console.error);

function listen() {
  if (!radio.value) return;
  player.play(radio.value); // appelé dans le geste de l'utilisateur (autoplay)
  router.push(`/player/${radio.value.id}`);
}
</script>

<style scoped>
/* ============ THÈME ============ */
.detail-header,
.detail-toolbar,
.detail-content {
  --green: #1ed760;
  --muted: #aaa;
}

/* ============ BARRE DU HAUT ============ */
.detail-toolbar {
  --background: #121212;
  --color: #fff;
  --border-width: 0;
  --min-height: 52px;
  padding-top: env(safe-area-inset-top);
}

.detail-toolbar ion-back-button {
  --color: #fff;
  --icon-font-size: 24px;
}

.detail-toolbar ion-button {
  --color: #fff;
}

.detail-toolbar ion-title {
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
.detail-content {
  --background: #121212;
  color: #fff;
}

.detail-stage {
  position: relative;
  min-height: 100%;
  overflow: hidden;
  isolation: isolate;
  background: #121212;
}

.detail-backdrop,
.detail-overlay {
  position: absolute;
  inset: -24px;
  width: calc(100% + 48px);
  height: calc(100% + 48px);
}

.detail-backdrop {
  object-fit: cover;
  filter: blur(28px) saturate(1.3);
  transform: scale(1.1);
  opacity: 0.5;
}

.detail-overlay {
  background: linear-gradient(
    180deg,
    rgba(18, 18, 18, 0.3) 0%,
    rgba(18, 18, 18, 0.8) 50%,
    #121212 100%
  );
}

.detail-layout {
  position: relative;
  z-index: 1;
  min-height: 100%;
  max-width: 560px;
  margin: 0 auto;
  box-sizing: border-box;

  padding:
    clamp(8px, 2dvh, 24px)
    max(24px, env(safe-area-inset-right))
    max(24px, env(safe-area-inset-bottom))
    max(24px, env(safe-area-inset-left));

  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(14px, 3dvh, 28px);
}

/* ============ POCHETTE ============ */
.cover-wrap {
  display: flex;
  justify-content: center;
}

.cover {
  width: min(72vw, 40dvh, 340px);
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.55);
}

.cover-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, #f2a65a, #b95750 45%, #281c3c);
}

.cover-fallback ion-icon {
  font-size: clamp(56px, 12dvh, 110px);
  color: rgba(255, 255, 255, 0.9);
}

/* ============ INFOS ============ */
.info {
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
}

.info h1 {
  margin: 0;
  max-width: 100%;
  font-size: clamp(1.4rem, 6vw, 2rem);
  font-weight: 800;
  line-height: 1.15;
  overflow-wrap: anywhere;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  color: #ddd;
  font-size: 0.8rem;
  font-weight: 600;
}

.chip ion-icon {
  font-size: 15px;
  color: var(--green);
}

.description {
  margin: 4px 0 0;
  max-width: 46ch;
  font-size: 0.95rem;
  line-height: 1.55;
  color: var(--muted);
}

/* ============ ACTION ============ */
.actions {
  width: 100%;
  max-width: 380px;
  margin-top: auto;
  padding-top: 8px;
}

.listen-button {
  --background: var(--green);
  --background-activated: #19b84f;
  --color: #000;
  --box-shadow: 0 10px 28px rgba(30, 215, 96, 0.28);
  margin: 0;
  font-weight: 800;
  text-transform: none;
  letter-spacing: 0.2px;
}

.listen-button ion-icon {
  font-size: 24px;
}

.error-text {
  padding: 24px;
  color: #ff6b6b;
  text-align: center;
}

/* ============ ÉCRANS COURTS ============ */
@media (max-height: 640px) {
  .cover {
    width: min(50vw, 30dvh, 200px);
  }

  .detail-layout {
    gap: 10px;
  }
}

/* ============ PAYSAGE ============ */
@media (orientation: landscape) and (max-height: 520px) {
  .detail-layout {
    max-width: 900px;
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    column-gap: clamp(20px, 5vw, 48px);
    align-content: center;
    align-items: center;
  }

  .cover-wrap {
    grid-column: 1;
    grid-row: 1 / 3;
  }

  .cover {
    width: min(100%, 60dvh);
  }

  .info,
  .actions {
    grid-column: 2;
    margin-top: 0;
  }

  .info {
    align-items: flex-start;
    text-align: left;
  }

  .chips {
    justify-content: flex-start;
  }
}

/* ============ TABLETTE / DESKTOP ============ */
@media (min-width: 768px) {
  .detail-layout {
    justify-content: center;
  }

  .actions {
    margin-top: 0;
  }

  .cover {
    width: min(60vw, 42dvh, 380px);
  }
}
</style>