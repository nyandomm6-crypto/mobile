<template>
  <ion-page>
    <ion-header class="ion-no-border fav-header">
      <ion-toolbar class="fav-toolbar">
        <ion-title>
          <span class="brand">
            <span class="brand-dot" aria-hidden="true"></span>
            Mes favoris
          </span>
        </ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="fav-content">
      <div class="fav-wrap">

        <!-- En-tête : cœur + compteur -->
        <section v-if="favorites.length" class="fav-hero">
          <div class="fav-icon" aria-hidden="true">
            <ion-icon :icon="heart" />
          </div>
          <div class="fav-text">
            <h1>Tes radios préférées</h1>
            <p>{{ favorites.length }} {{ favorites.length > 1 ? 'radios' : 'radio' }}</p>
          </div>
        </section>

        <EmptyState
          v-if="!favorites.length"
          message="Vous n’avez pas encore de radio favorite."
          :icon="heartOutline"
        />

        <ion-list v-else class="radio-list" lines="none">
          <RadioCard
            v-for="r in favorites" :key="r.id" :radio="r" favorite
            :category-name="categoryName(r.categorieId)" @select="open" @toggle-favorite="toggle"
          />
        </ion-list>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonIcon, onIonViewWillEnter } from '@ionic/vue';
import { heart, heartOutline } from 'ionicons/icons';
import RadioCard from '@/components/RadioCard.vue';
import EmptyState from '@/components/EmptyState.vue';
import { useFavoris } from '@/composables/useFavoris';
import { useRadio } from '@/composables/useRadio';
import type { Radio } from '@/types/Radio';

const router = useRouter();
const { favorites, loadFavoris, toggleFavorite } = useFavoris();
const { categoryName, loadCategories } = useRadio();
const open = (r: Radio) => router.push(`/radio/${r.id}`);
const toggle = (r: Radio) => toggleFavorite(r).catch(console.error);
onIonViewWillEnter(() => Promise.all([loadFavoris(), loadCategories()]));
</script>

<style scoped>
/* ============ THÈME ============ */
.fav-header,
.fav-toolbar,
.fav-content {
  --green: #1ed760;
  --muted: #aaa;
}

/* ============ BARRE DU HAUT ============ */
.fav-toolbar {
  --background: #121212;
  --color: #fff;
  --border-width: 0;
  padding-top: env(safe-area-inset-top);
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
.fav-content {
  --background: #121212;
  color: #fff;
}

.fav-wrap {
  max-width: 640px;
  margin: 0 auto;
  padding:
    8px
    max(18px, env(safe-area-inset-right))
    24px
    max(18px, env(safe-area-inset-left));
  box-sizing: border-box;
}

/* ============ EN-TÊTE ============ */
.fav-hero {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 8px 0 14px;
}

.fav-icon {
  flex: 0 0 auto;
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 28px;
  color: #fff;
  background: linear-gradient(145deg, #1ed760, #0f7a38 60%, #0b2e1b);
  box-shadow: 0 8px 24px rgba(30, 215, 96, 0.25);
}

.fav-text {
  min-width: 0;
}

.fav-text h1 {
  margin: 0 0 3px;
  font-size: clamp(1.2rem, 5vw, 1.5rem);
  font-weight: 800;
  line-height: 1.15;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fav-text p {
  margin: 0;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--muted);
}

/* ============ LISTE ============ */
.radio-list {
  padding: 0;
  background: transparent;
  --background: transparent;
}

/* ============ TABLETTE / DESKTOP ============ */
@media (min-width: 768px) {
  .fav-wrap {
    padding-top: 16px;
  }
}
</style>