<template>
  <ion-page>
    <ion-header class="ion-no-border home-header">
      <ion-toolbar class="home-toolbar">
        <ion-title>
          <span class="brand">
            <span class="brand-dot" aria-hidden="true"></span>
            Radio Live
          </span>
        </ion-title>
        <ion-buttons slot="end">
          <ion-button v-if="auth.isAdmin" aria-label="Espace administrateur" router-link="/admin">
            <ion-icon slot="icon-only" :icon="settingsOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="home-content">
      <ion-refresher slot="fixed" @ionRefresh="refresh">
        <ion-refresher-content />
      </ion-refresher>

      <div class="home-wrap">

        <!-- SALUTATION -->
        <section class="greeting">
          <div class="avatar" aria-hidden="true">{{ initial }}</div>
          <div class="greeting-text">
            <h1>Yoh {{ auth.user?.displayName ?? '' }} 👋</h1>
            <p>Qu'est-ce qu'on écoute aujourd'hui ?</p>
          </div>
        </section>

        <LoadingComponent v-if="loading && !radios.length" />
        <p v-else-if="error" class="error-text">{{ error }}</p>
        <EmptyState v-else-if="!radios.length" message="Aucune radio disponible pour le moment." />

        <template v-else>

          <!-- À LA UNE -->
          <button v-if="featured" type="button" class="hero" @click="open(featured)">
            <img
              v-if="featured.imageUrl"
              class="hero-img"
              :src="featured.imageUrl"
              alt=""
              aria-hidden="true"
            />
            <div v-else class="hero-img hero-fallback" aria-hidden="true"></div>
            <div class="hero-shade" aria-hidden="true"></div>

            <div class="hero-content">
              <span class="live-badge"><span class="live-dot"></span>À la une</span>
              <h2>{{ featured.titre }}</h2>
              <p v-if="categoryName(featured.categorieId)">{{ categoryName(featured.categorieId) }}</p>
            </div>

            <span class="hero-play" aria-hidden="true">
              <ion-icon :icon="play" />
            </span>
          </button>

          <!-- DERNIÈRES RADIOS -->
          <div class="section-head">
            <h3>Dernières radios</h3>
            <router-link to="/radios" class="see-all">Tout voir</router-link>
          </div>

          <ion-list v-if="others.length" class="radio-list" lines="none">
            <RadioCard
              v-for="r in others" :key="r.id" :radio="r"
              :favorite="isFavorite(r.id)" :category-name="categoryName(r.categorieId)"
              @select="open" @toggle-favorite="toggle"
            />
          </ion-list>

          <ion-button
            expand="block"
            shape="round"
            class="all-button"
            router-link="/radios"
          >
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
/* ============ THÈME ============ */
.home-header,
.home-toolbar,
.home-content {
  --green: #1ed760;
  --muted: #aaa;
}

/* ============ BARRE DU HAUT ============ */
.home-toolbar {
  --background: #121212;
  --color: #fff;
  --border-width: 0;
  padding-top: env(safe-area-inset-top);
}

.home-toolbar ion-button {
  --color: #fff;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: 0.3px;
}

.brand-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 12px var(--green);
}

/* ============ PAGE ============ */
.home-content {
  --background: #121212;
  color: #fff;
}

.home-wrap {
  max-width: 640px;
  margin: 0 auto;
  padding:
    8px
    max(18px, env(safe-area-inset-right))
    24px
    max(18px, env(safe-area-inset-left));
  box-sizing: border-box;
}

/* ============ SALUTATION ============ */
.greeting {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 8px 0 20px;
}

.avatar {
  flex: 0 0 auto;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 1.2rem;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(145deg, #f2a65a, #b95750 55%, #281c3c);
}

.greeting-text {
  min-width: 0;
}

.greeting-text h1 {
  margin: 0 0 3px;
  font-size: clamp(1.25rem, 5.5vw, 1.6rem);
  font-weight: 800;
  line-height: 1.15;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.greeting-text p {
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
}

/* ============ À LA UNE ============ */
.hero {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  max-height: 340px;
  padding: 0;
  border: 0;
  border-radius: 18px;
  overflow: hidden;
  text-align: left;
  color: #fff;
  cursor: pointer;
  background: #1c1c1c;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5);
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.15s ease;
}

.hero:active {
  transform: scale(0.985);
}

.hero:focus-visible {
  outline: 2px solid var(--green);
  outline-offset: 3px;
}

.hero-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-fallback {
  background: linear-gradient(145deg, #f2a65a, #b95750 45%, #281c3c);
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
  padding: 16px;
}

.live-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  margin-bottom: 8px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--green);
  background: rgba(18, 18, 18, 0.65);
  backdrop-filter: blur(6px);
}

.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--green);
  animation: live-pulse 1.8s ease-out infinite;
}

@keyframes live-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(30, 215, 96, 0.6); }
  100% { box-shadow: 0 0 0 8px rgba(30, 215, 96, 0); }
}

@media (prefers-reduced-motion: reduce) {
  .live-dot { animation: none; }
}

.hero-content h2 {
  margin: 0;
  font-size: clamp(1.15rem, 5vw, 1.5rem);
  font-weight: 800;
  line-height: 1.2;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.hero-content p {
  margin: 4px 0 0;
  font-size: 0.85rem;
  color: #ccc;
}

.hero-play {
  position: absolute;
  right: 16px;
  bottom: 16px;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--green);
  color: #000;
  font-size: 26px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45);
}

/* ============ SECTION ============ */
.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin: 26px 2px 6px;
}

.section-head h3 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
}

.see-all {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--muted);
  text-decoration: none;
}

.see-all:active {
  color: #fff;
}

/* ============ LISTE ============ */
.radio-list {
  background: transparent;
  padding: 0;
  --background: transparent;
}

.all-button {
  --background: transparent;
  --color: #fff;
  --border-color: rgba(255, 255, 255, 0.35);
  --border-width: 1px;
  --border-style: solid;
  margin: 18px 0 0;
  text-transform: none;
  font-weight: 600;
}

.error-text {
  padding: 16px;
  color: #ff6b6b;
  text-align: center;
}

/* ============ TABLETTE / DESKTOP ============ */
@media (min-width: 768px) {
  .home-wrap {
    padding-top: 16px;
  }

  .hero {
    aspect-ratio: 2 / 1;
  }
}
</style>