<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/home" text="" />
        </ion-buttons>
        <ion-title>En écoute</ion-title>
        <ion-buttons slot="end">
          <ion-button aria-label="Plus d'options">
            <ion-icon slot="icon-only" :icon="ellipsisHorizontal" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="app-content" :scroll-y="false">
      <div v-if="player.current" class="stage">

        <CachedImage
          v-if="player.current.imageUrl"
          class="stage-bg"
          :url="player.current.imageUrl"
          alt=""
          aria-hidden="true"
        />
        <div class="stage-shade" aria-hidden="true"></div>

        <div class="app-wrap player">

          <!-- POCHETTE -->
          <CachedImage
            v-if="player.current.imageUrl"
            class="cover"
            :url="player.current.imageUrl"
            :alt="player.current.titre"
          />
          <div v-else class="cover cover-fallback" aria-hidden="true">
            <ion-icon :icon="radioOutline" />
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
          <div class="volume">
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
            <span class="app-muted">{{ Math.round(player.volume * 100) }} %</span>
          </div>

          <!-- CONTRÔLES -->
          <div class="transport">
            <ion-button fill="clear" class="btn-icon" aria-label="Radio précédente" @click="player.previous()">
              <ion-icon slot="icon-only" :icon="playSkipBack" />
            </ion-button>

            <ion-button
              class="play-button"
              :aria-label="player.isPlaying ? 'Pause' : 'Lecture'"
              @click="player.toggle()"
            >
              <ion-spinner v-if="player.status === 'loading'" name="crescent" slot="icon-only" />
              <ion-icon v-else slot="icon-only" :icon="player.isPlaying ? pause : play" />
            </ion-button>

            <ion-button fill="clear" class="btn-icon" aria-label="Radio suivante" @click="player.next()">
              <ion-icon slot="icon-only" :icon="playSkipForward" />
            </ion-button>
          </div>

          <!-- ARRÊTER -->
          <ion-button expand="block" fill="outline" class="btn btn-outline stop" @click="stop">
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
import CachedImage from '@/components/CachedImage.vue';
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
    const radio = await radioService.get(id, { fresh: true });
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
.stage {
  height: 100%;
}

.player {
  height: 100%;
  min-height: 0;
  padding-top: clamp(4px, 1.5dvh, var(--sp-2));
  padding-bottom: clamp(4px, 1.5dvh, var(--sp-2));
  align-items: center;
  justify-content: space-evenly;
  gap: clamp(4px, 1.8dvh, var(--sp-4));
  text-align: center;
  overflow: hidden;
}

.track-info {
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
}

.track-info h1 {
  max-width: 100%;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.volume {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  text-align: center;
  gap: var(--sp-1);
}

.volume-range {
  --bar-background: var(--app-text-3);
  --bar-background-active: var(--app-accent);
  --knob-background: var(--app-text);
  --knob-size: 16px;
  --bar-height: 4px;
  padding: 0;
  color: var(--app-text-2);
}

.volume-range ion-icon {
  font-size: 20px;
  color: var(--app-text-2);
}

.transport {
  width: 100%;
  max-width: 320px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.transport .btn-icon ion-icon {
  font-size: 32px;
}

.play-button {
  --background: var(--app-text);
  --color: var(--app-accent-contrast);
  --border-radius: 50%;
  --padding-start: 0;
  --padding-end: 0;
  --box-shadow: none;
  width: 72px;
  height: 72px;
  margin: 0;
}

.play-button ion-icon {
  font-size: 36px;
}

.play-button ion-spinner {
  color: var(--app-accent-contrast);
  width: 28px;
  height: 28px;
}

.stop {
  width: 100%;
}

.load-error {
  padding: var(--sp-4);
  text-align: center;
}

@media (orientation: portrait) and (max-height: 700px) {
  .player {
    gap: clamp(2px, 1dvh, var(--sp-2));
  }

  .player > .cover {
    width: min(62vw, 28dvh, 240px);
  }

  .play-button {
    width: clamp(56px, 9dvh, 68px);
    height: clamp(56px, 9dvh, 68px);
  }

  .play-button ion-icon {
    font-size: 32px;
  }

  .stop {
    --btn-h: 42px;
    min-height: 42px;
    height: 42px;
  }
}

@media (orientation: portrait) and (max-height: 560px) {
  .player > .cover {
    width: min(48vw, 21dvh, 180px);
  }

  .track-info {
    gap: var(--sp-1);
  }

  .track-info h1 {
    font-size: var(--fs-lg);
  }

  .transport .btn-icon ion-icon {
    font-size: 26px;
  }

  .play-button {
    width: 52px;
    height: 52px;
  }

  .stop {
    --btn-h: 38px;
    min-height: 38px;
    height: 38px;
  }
}

@media (orientation: landscape) and (max-height: 700px) {
  .player {
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    column-gap: clamp(var(--sp-3), 4vw, var(--sp-5));
    row-gap: clamp(2px, 1.5dvh, var(--sp-2));
    align-content: center;
    justify-items: center;
    max-width: 900px;
  }

  .player > .cover {
    grid-column: 1;
    grid-row: 1 / 5;
    width: min(42vw, 60dvh, 320px);
    max-width: 100%;
    align-self: center;
  }

  .track-info {
    grid-column: 2;
    grid-row: 1;
  }

  .volume {
    grid-column: 2;
    grid-row: 2;
    max-width: 480px;
  }

  .transport {
    grid-column: 2;
    grid-row: 3;
  }

  .stop {
    grid-column: 2;
    grid-row: 4;
    max-width: 480px;
  }
}
</style>
