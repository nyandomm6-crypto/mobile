<template>
  <div class="mini" @click="open">
    <CachedImage :url="player.current?.imageUrl" alt="" />
    <div class="txt">
      <div ref="titleViewport" class="title-viewport">
        <div class="title-track" :class="{ scrolling: titleOverflows }">
          <strong ref="titleText">{{ player.current?.titre }}</strong>
          <strong v-if="titleOverflows" aria-hidden="true">{{ player.current?.titre }}</strong>
        </div>
      </div>
      <small>{{ label }}</small>
    </div>
    <ion-button fill="clear" aria-label="Radio précédente" @click.stop="player.previous()">
      <ion-icon slot="icon-only" :icon="playSkipBack" />
    </ion-button>
    <ion-button fill="clear" @click.stop="player.toggle()">
      <ion-spinner v-if="player.status === 'loading'" name="dots" slot="icon-only" />
      <ion-icon v-else slot="icon-only" :icon="player.isPlaying ? pause : play" />
    </ion-button>
    <ion-button fill="clear" aria-label="Radio suivante" @click.stop="player.next()">
      <ion-icon slot="icon-only" :icon="playSkipForward" />
    </ion-button>
    <ion-button fill="clear" color="medium" @click.stop="player.stop()">
      <ion-icon slot="icon-only" :icon="close" />
    </ion-button>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { IonButton, IonIcon, IonSpinner } from '@ionic/vue';
import { play, pause, close, playSkipBack, playSkipForward } from 'ionicons/icons';
import CachedImage from '@/components/CachedImage.vue';
import { usePlayerStore } from '@/stores/player.store';

const player = usePlayerStore();
const router = useRouter();
const labels: Record<string, string> = {
  idle: 'Arrêtée', loading: 'Chargement…', playing: 'En direct', paused: 'En pause', error: 'Erreur de lecture',
};
const label = computed(() => labels[player.status]);
const titleViewport = ref<HTMLElement | null>(null);
const titleText = ref<HTMLElement | null>(null);
const titleOverflows = ref(false);
let titleResizeObserver: ResizeObserver | undefined;

function measureTitle() {
  const viewport = titleViewport.value;
  const text = titleText.value;
  titleOverflows.value = !!viewport && !!text && text.scrollWidth > viewport.clientWidth;
}

watch(
  () => player.current?.titre,
  async () => {
    await nextTick();
    measureTitle();
  },
);

onMounted(() => {
  if (titleViewport.value) {
    titleResizeObserver = new ResizeObserver(measureTitle);
    titleResizeObserver.observe(titleViewport.value);
  }
  measureTitle();
});

onBeforeUnmount(() => titleResizeObserver?.disconnect());

const open = () => player.current && router.push(`/player/${player.current.id}`);
</script>

<style scoped>
.mini {
  position: fixed;
  left: var(--sp-2);
  right: var(--sp-2);
  bottom: calc(56px + var(--ion-safe-area-bottom, 0px) + var(--sp-2));
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: var(--sp-1);
  padding: var(--sp-2);
  border-radius: var(--radius);
  background: var(--app-surface-2);
  color: var(--app-text);
  font-size: var(--fs-md);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
}

img {
  width: 44px;
  height: 44px;
  flex: 0 0 auto;
  margin-right: var(--sp-2);
  border-radius: 8px;
  object-fit: cover;
}

ion-button {
  --color: var(--app-text);
  --padding-start: 0;
  --padding-end: 0;
  width: var(--icon-btn);
  height: var(--icon-btn);
  margin: 0;
  flex: 0 0 auto;
}

ion-button ion-icon {
  font-size: 24px;
}

.txt {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.txt strong {
  font-size: var(--fs-md);
  font-weight: 700;
}

.txt small {
  font-size: var(--fs-xs);
  color: var(--app-text-2);
}

.title-viewport { width: 100%; min-width: 0; overflow: hidden; white-space: nowrap; }
.title-track { display: flex; width: max-content; }
.title-track strong { flex: none; margin-right: 32px; white-space: nowrap; }
.title-track.scrolling { animation: title-marquee 12s linear infinite; }
@keyframes title-marquee {
  to { transform: translateX(-50%); }
}
@media (prefers-reduced-motion: reduce) {
  .title-track.scrolling { animation: none; }
}
</style>
