<template>
  <ion-page>
    <!-- BARRE DE NAVIGATION + « En écoute » -->
    <ion-header class="ion-no-border player-header">
      <ion-toolbar class="player-toolbar">
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/home" text="" />
        </ion-buttons>
        <ion-title>
          <span class="toolbar-kicker">EN ÉCOUTE</span>
        </ion-title>
        <ion-buttons slot="end">
          <ion-button aria-label="Plus d'options">
            <ion-icon slot="icon-only" :icon="ellipsisHorizontal" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="player-content ion-text-center" :scroll-y="false">
      <div v-if="player.current" class="player-stage">

        <!-- Fond flouté -->
        <img
          v-if="player.current.imageUrl"
          class="player-backdrop"
          :src="player.current.imageUrl"
          alt=""
          aria-hidden="true"
        />
        <div class="backdrop-overlay" aria-hidden="true"></div>

        <div class="player-layout">

          <!-- POCHETTE -->
          <div class="cover-wrap">
            <img
              v-if="player.current.imageUrl"
              class="cover"
              :src="player.current.imageUrl"
              :alt="player.current.titre"
            />
            <div v-else class="cover cover-fallback" aria-hidden="true">
              <ion-icon :icon="radioOutline" />
            </div>
          </div>

          <!-- TITRE + STATUT -->
          <div class="track-info">
            <h1>{{ player.current.titre }}</h1>
            <p class="status-pill" :class="`is-${player.status}`">
              <span class="status-dot" aria-hidden="true"></span>
              {{ statusLabel }}
            </p>
            <p v-if="player.error" class="error-text">{{ player.error }}</p>
          </div>

          <!-- VOLUME -->
          <div class="volume-control">
            <ion-range
              class="volume-range"
              :value="player.volume"
              :min="0"
              :max="1"
              :step="0.01"
              aria-label="Volume"
              @ionInput="onVolumeInput"
            >
              <ion-icon slot="start" :icon="volumeLowOutline" />
              <ion-icon slot="end" :icon="volumeHighOutline" />
            </ion-range>
            <div class="volume-value">{{ Math.round(player.volume * 100) }} %</div>
          </div>

          <!-- CONTRÔLES -->
          <div class="transport-controls">
            <ion-button fill="clear" class="side-button" aria-label="Radio précédente" @click="player.previous()">
              <ion-icon slot="icon-only" :icon="playSkipBack" />
            </ion-button>

            <ion-button
              class="play-button"
              shape="round"
              :aria-label="player.isPlaying ? 'Pause' : 'Lecture'"
              @click="player.toggle()"
            >
              <ion-spinner v-if="player.status === 'loading'" name="crescent" slot="icon-only" />
              <ion-icon v-else slot="icon-only" :icon="player.isPlaying ? pause : play" />
            </ion-button>

            <ion-button fill="clear" class="side-button" aria-label="Radio suivante" @click="player.next()">
              <ion-icon slot="icon-only" :icon="playSkipForward" />
            </ion-button>
          </div>

          <!-- ARRÊTER -->
          <ion-button fill="outline" shape="round" class="stop-button" @click="stop">
            <ion-icon slot="start" :icon="stopIcon" />
            Arrêter
          </ion-button>

        </div>
      </div>

      <LoadingComponent v-else-if="loading" />
      <p v-else-if="loadError" class="error-text load-error">{{ loadError }}</p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonButton, IonIcon, IonSpinner, IonContent, IonRange, onIonViewWillEnter,
} from '@ionic/vue';
import type { RangeCustomEvent } from '@ionic/core';
import {
  play, pause, stop as stopIcon, playSkipBack, playSkipForward,
  ellipsisHorizontal, radioOutline, volumeLowOutline, volumeHighOutline,
} from 'ionicons/icons';
import LoadingComponent from '@/components/LoadingComponent.vue';
import { radioService } from '@/services/radio.service';
import { apiError } from '@/services/api.service';
import { usePlayerStore } from '@/stores/player.store';

const route = useRoute();
const router = useRouter();
const player = usePlayerStore();
const loading = ref(false);
const loadError = ref('');
const labels: Record<string, string> = {
  idle: 'Arrêtée', loading: 'Chargement du flux…', playing: 'En direct', paused: 'En pause', error: 'Erreur de lecture',
};
const statusLabel = computed(() => labels[player.status]);

function onVolumeInput(event: RangeCustomEvent) {
  const value = event.detail.value;
  if (typeof value === 'number') player.setVolume(value);
}

// Ouverture directe (ex. depuis une notification) : on charge la radio et on la lance
onIonViewWillEnter(async () => {
  const id = route.params.id as string;
  if (player.current?.id === id) return;
  loading.value = true;
  loadError.value = '';
  try {
    const radio = await radioService.get(id);
    await player.play(radio);
  } catch (e) {
    loadError.value = apiError(e);
  } finally {
    loading.value = false;
  }
});

function stop() {
  player.stop();
  router.back();
}
</script>

<style scoped>
/* ============ THÈME (identique au lecteur de musique) ============ */
.player-content,
.player-header,
.player-toolbar {
  --green: #1ed760;
  --muted: #aaa;
}

/* ============ BARRE DU HAUT ============ */
.player-toolbar {
  --background: #121212;
  --color: #fff;
  --border-width: 0;
  --min-height: 52px;
  padding-top: env(safe-area-inset-top);
}

.player-toolbar ion-back-button {
  --color: #fff;
  --icon-font-size: 24px;
}

.player-toolbar ion-button {
  --color: #fff;
}

.player-toolbar ion-title {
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
.player-content {
  --background: #121212;
  --padding-top: 0;
  --padding-bottom: 0;
  color: #fff;
}

.player-stage {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  isolation: isolate;
  background: #121212;
}

.player-backdrop,
.backdrop-overlay {
  position: absolute;
  inset: -24px;
  width: calc(100% + 48px);
  height: calc(100% + 48px);
}

.player-backdrop {
  object-fit: cover;
  filter: blur(28px) saturate(1.3);
  transform: scale(1.1);
  opacity: 0.55;
}

/* Fondu vers le noir du thème, comme sur le lecteur de musique */
.backdrop-overlay {
  background: linear-gradient(
    180deg,
    rgba(18, 18, 18, 0.35) 0%,
    rgba(18, 18, 18, 0.82) 55%,
    #121212 100%
  );
}

.player-layout {
  position: relative;
  z-index: 1;
  height: 100%;
  min-height: 0;
  max-width: 560px;
  margin: 0 auto;
  box-sizing: border-box;

  padding:
    clamp(4px, 1.5dvh, 16px)
    max(24px, env(safe-area-inset-right))
    max(18px, env(safe-area-inset-bottom))
    max(24px, env(safe-area-inset-left));

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-evenly;
  gap: clamp(6px, 1.6dvh, 20px);
  overflow: hidden;
  color: #fff;
}

/* ============ POCHETTE ============ */
.cover-wrap {
  flex: 0 1 auto;
  min-height: 0;
  display: flex;
  justify-content: center;
}

.cover {
  width: min(72vw, 36dvh, 340px);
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

/* ============ TITRE + STATUT ============ */
.track-info {
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.track-info h1 {
  max-width: 100%;
  margin: 0;
  font-size: clamp(1.25rem, 3.6dvh, 1.75rem);
  font-weight: 750;
  line-height: 1.2;

  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.status-pill {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  color: var(--muted);
  font-size: 0.8rem;
  font-weight: 600;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--muted);
}

.status-pill.is-playing {
  color: var(--green);
  background: rgba(30, 215, 96, 0.14);
}

.status-pill.is-playing .status-dot {
  background: var(--green);
  animation: live-pulse 1.6s ease-out infinite;
}

.status-pill.is-loading .status-dot {
  background: #ffc77a;
}

.status-pill.is-error {
  color: #ff6b6b;
  background: rgba(255, 107, 107, 0.14);
}

.status-pill.is-error .status-dot {
  background: #ff6b6b;
}

@keyframes live-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(30, 215, 96, 0.6); }
  100% { box-shadow: 0 0 0 8px rgba(30, 215, 96, 0); }
}

@media (prefers-reduced-motion: reduce) {
  .status-pill.is-playing .status-dot { animation: none; }
}

.error-text {
  margin: 0;
  color: #ff6b6b;
  font-size: 0.85rem;
}

.load-error {
  padding: 24px;
}

/* ============ VOLUME ============ */
.volume-control {
  width: 100%;
  max-width: 380px;
  flex-shrink: 0;
}

.volume-range {
  --bar-background: #555;
  --bar-background-active: var(--green);
  --knob-background: #fff;
  --knob-size: 14px;
  --bar-height: 4px;
  padding: 0;
  color: var(--muted);
}

.volume-range ion-icon {
  font-size: 20px;
  color: var(--muted);
}

.volume-value {
  margin-top: 2px;
  font-size: 0.7rem;
  color: var(--muted);
  text-align: center;
}

/* ============ CONTRÔLES ============ */
.transport-controls {
  width: 100%;
  max-width: 340px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.side-button {
  --color: #fff;
  --padding-start: 10px;
  --padding-end: 10px;
}

.side-button ion-icon {
  font-size: clamp(26px, 4dvh, 32px);
}

.play-button {
  --background: #fff;
  --color: #000;
  --border-radius: 50%;
  --padding-start: 0;
  --padding-end: 0;
  --box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);

  width: clamp(64px, 10dvh, 80px);
  height: clamp(64px, 10dvh, 80px);
  margin: 0;
  flex-shrink: 0;
}

.play-button ion-icon {
  font-size: clamp(32px, 5dvh, 40px);
}

.play-button ion-spinner {
  --color: #000;
  color: #000;
  width: 30px;
  height: 30px;
}

/* ============ ARRÊTER ============ */
.stop-button {
  --color: #fff;
  --border-color: rgba(255, 255, 255, 0.35);
  --border-width: 1px;
  --padding-start: 22px;
  --padding-end: 22px;
  margin: 0;
  flex-shrink: 0;
  text-transform: none;
  font-weight: 600;
}

/* ============ ÉCRANS COURTS ============ */
@media (max-height: 640px) {
  .cover {
    width: min(50vw, 28dvh, 200px);
  }

  .track-info {
    gap: 5px;
  }

  .status-pill {
    padding: 3px 10px;
  }
}

/* ============ PAYSAGE ============ */
@media (orientation: landscape) and (max-height: 520px) {
  .player-layout {
    max-width: 900px;
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    column-gap: clamp(20px, 5vw, 48px);
    row-gap: 6px;
    align-content: center;
    align-items: center;
    justify-items: center;
  }

  .cover-wrap {
    grid-column: 1;
    grid-row: 1 / 5;
  }

  .cover {
    width: min(100%, 62dvh);
  }

  .track-info,
  .volume-control,
  .transport-controls,
  .stop-button {
    grid-column: 2;
  }

  .play-button {
    width: 56px;
    height: 56px;
  }
}

/* ============ TABLETTE / DESKTOP ============ */
@media (min-width: 768px) {
  .player-layout {
    justify-content: center;
    gap: clamp(14px, 3dvh, 32px);
  }

  .cover {
    width: min(60vw, 42dvh, 380px);
  }
}
</style>