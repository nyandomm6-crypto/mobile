<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-title>Radio Live</ion-title>
        <ion-buttons slot="end">
          <ion-button v-if="auth.isAdmin" aria-label="Espace administrateur" router-link="/admin">
            <ion-icon slot="icon-only" :icon="settingsOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="app-content">
      <ion-refresher slot="fixed" @ionRefresh="refresh">
        <ion-refresher-content />
      </ion-refresher>

      <div class="app-wrap">

        <!-- SALUTATION -->
        <section class="greeting">
          <div class="avatar" aria-hidden="true">{{ initial }}</div>
          <div class="greeting-text">
            <h1>Yoh {{ auth.user?.displayName ?? '' }} !</h1>
            <p class="app-muted">Qu'est-ce qu'on écoute aujourd'hui ?</p>
          </div>
        </section>

        <LoadingComponent v-if="loading && !radios.length" />
        <p v-else-if="error" class="error-text">{{ error }}</p>
        <EmptyState v-else-if="!radios.length" message="Aucune radio disponible pour le moment." />

        <template v-else>

          <!-- À LA UNE -->
          <button v-if="featured" type="button" class="hero" @click="open(featured)">
            <CachedImage
              v-if="featured.imageUrl"
              class="hero-img"
              :url="featured.imageUrl"
              alt=""
              aria-hidden="true"
            />
            <div v-else class="hero-img cover-fallback" aria-hidden="true"></div>
            <div class="hero-shade" aria-hidden="true"></div>

            <div class="hero-content">
              <span class="status-pill is-playing"><span class="status-dot"></span>À la une</span>
              <h2>{{ featured.titre }}</h2>
              <p v-if="categoryName(featured.categorieId)" class="app-muted">{{ categoryName(featured.categorieId) }}</p>
            </div>

            <span class="hero-play" aria-hidden="true">
              <ion-icon :icon="play" />
            </span>
          </button>

          <!-- DERNIÈRES RADIOS -->
          <div class="app-section-head">
            <h2>Dernières radios</h2>
            <router-link to="/radios" class="app-link">Tout voir</router-link>
          </div>

          <ion-list v-if="others.length" class="app-list" lines="none">
            <RadioCard
              v-for="r in others" :key="r.id" :radio="r"
              :favorite="isFavorite(r.id)" :category-name="categoryName(r.categorieId)"
              @select="open" @toggle-favorite="toggle"
            />
          </ion-list>

          <ion-button expand="block" fill="outline" class="btn btn-outline" router-link="/radios">
            Voir toutes les radios
          </ion-button>

        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonContent, IonList,
  IonButton, IonIcon, IonRefresher, IonRefresherContent, onIonViewWillEnter,
} from '@ionic/vue';
import { play, settingsOutline } from 'ionicons/icons';
import RadioCard from '@/components/RadioCard.vue';
import CachedImage from '@/components/CachedImage.vue';
import EmptyState from '@/components/EmptyState.vue';
import LoadingComponent from '@/components/LoadingComponent.vue';
import { useRadio } from '@/composables/useRadio';
import { useFavoris } from '@/composables/useFavoris';
import { useAuthStore } from '@/stores/auth.store';
import type { Radio } from '@/types/Radio';

const router = useRouter();
const auth = useAuthStore();
const { radios, loading, error, loadRadios, loadCategories, categoryName } = useRadio();
const { loadFavoris, isFavorite, toggleFavorite } = useFavoris();

const latest = computed(() => radios.value.slice(0, 6));
const featured = computed(() => latest.value[0]);
const others = computed(() => latest.value.slice(1));
const initial = computed(() => (auth.user?.displayName ?? '?').trim().charAt(0).toUpperCase() || '?');

const open = (r: Radio) => router.push(`/radio/${r.id}`);
const toggle = (r: Radio) => toggleFavorite(r).catch(console.error);

async function loadAll() {
  await Promise.all([loadRadios(), loadCategories(), loadFavoris()]);
}
async function refresh(ev: CustomEvent) {
  await loadAll();
  (ev.target as any).complete();
}
onIonViewWillEnter(loadAll);
</script>

<style scoped>
.greeting {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
}

.greeting .avatar {
  --size: 56px;
}

.greeting-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
}

.greeting-text h1 {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* À la une */
.hero {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  max-height: 320px;
  padding: 0;
  border: 0;
  border-radius: var(--radius);
  overflow: hidden;
  text-align: left;
  color: var(--app-text);
  background: var(--app-surface);
  cursor: pointer;
  font: inherit;
  -webkit-tap-highlight-color: transparent;
}

.hero:focus-visible {
  outline: 2px solid var(--app-accent);
  outline-offset: 3px;
}

.hero-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(18, 18, 18, 0) 30%, rgba(18, 18, 18, 0.92) 100%);
}

.hero-content {
  position: absolute;
  left: 0;
  right: 72px;
  bottom: 0;
  padding: var(--sp-4);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--sp-2);
}

.hero-content h2 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.hero-play {
  position: absolute;
  right: var(--sp-4);
  bottom: var(--sp-4);
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--app-accent);
  color: var(--app-accent-contrast);
  font-size: 24px;
}
</style>
