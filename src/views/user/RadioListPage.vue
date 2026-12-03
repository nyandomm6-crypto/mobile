<template>
  <ion-page>
    <ion-header class="ion-no-border all-header">
      <ion-toolbar class="all-toolbar title-toolbar">
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/home" text="" />
        </ion-buttons>
        <ion-title>
          <span class="toolbar-kicker">TOUTES LES RADIOS</span>
        </ion-title>
      </ion-toolbar>

      <ion-toolbar class="all-toolbar chips-toolbar">
        <ion-segment v-model="cat" scrollable class="chips" mode="md">
          <ion-segment-button value="" class="chip">
            <ion-label>Toutes</ion-label>
          </ion-segment-button>
          <ion-segment-button v-for="c in categories" :key="c.id" :value="c.id" class="chip">
            <ion-label>{{ c.nom }}</ion-label>
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>

    <ion-content class="all-content">
      <div class="all-wrap">

        <LoadingComponent v-if="loading && !radios.length" />
        <p v-else-if="error" class="error-text">{{ error }}</p>
        <EmptyState v-else-if="!filtered.length" message="Aucune radio dans cette catégorie." />

        <template v-else>
          <p class="result-count">
            {{ filtered.length }} {{ filtered.length > 1 ? 'radios' : 'radio' }}
            <template v-if="cat">· {{ categoryName(cat) }}</template>
          </p>

          <ion-list class="radio-list" lines="none">
            <RadioCard
              v-for="r in filtered" :key="r.id" :radio="r"
              :favorite="isFavorite(r.id)" :category-name="categoryName(r.categorieId)"
              @select="open" @toggle-favorite="toggle"
            />
          </ion-list>
        </template>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonSegment, IonSegmentButton, IonLabel, IonContent, IonList, onIonViewWillEnter } from '@ionic/vue';
import RadioCard from '@/components/RadioCard.vue';
import EmptyState from '@/components/EmptyState.vue';
import LoadingComponent from '@/components/LoadingComponent.vue';
import { useRadio } from '@/composables/useRadio';
import { useFavoris } from '@/composables/useFavoris';
import type { Radio } from '@/types/Radio';

const router = useRouter();
const { radios, categories, loading, error, loadRadios, loadCategories, categoryName } = useRadio();
const { loadFavoris, isFavorite, toggleFavorite } = useFavoris();
const cat = ref('');
const filtered = computed(() => (cat.value ? radios.value.filter((r) => r.categorieId === cat.value) : radios.value));

const open = (r: Radio) => router.push(`/radio/${r.id}`);
const toggle = (r: Radio) => toggleFavorite(r).catch(console.error);
onIonViewWillEnter(() => Promise.all([loadRadios(), loadCategories(), loadFavoris()]));
</script>

<style scoped>
/* ============ THÈME ============ */
.all-header,
.all-toolbar,
.all-content {
  --green: #1ed760;
  --muted: #aaa;
}

/* ============ BARRES DU HAUT ============ */
.all-toolbar {
  --background: #121212;
  --color: #fff;
  --border-width: 0;
}

.title-toolbar {
  --min-height: 52px;
  padding-top: env(safe-area-inset-top);
}

.title-toolbar ion-back-button {
  --color: #fff;
  --icon-font-size: 24px;
}

.title-toolbar ion-title {
  padding: 0;
  text-align: center;
}

.toolbar-kicker {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2px;
  color: var(--muted);
}

.chips-toolbar {
  --min-height: 0;
  padding: 2px 0 8px;
}

/* ============ FILTRES EN PASTILLES ============ */
.chips {
  --background: transparent;
  min-height: 0;
  padding: 0 max(14px, env(safe-area-inset-left));
  gap: 8px;
}

.chip {
  --background: #2a2a2a;
  --background-checked: #fff;
  --background-hover: #333;
  --color: #ddd;
  --color-checked: #000;
  --color-focused: #fff;
  --indicator-height: 0;
  --indicator-color: transparent;
  --border-radius: 999px;
  --padding-start: 16px;
  --padding-end: 16px;
  --padding-top: 0;
  --padding-bottom: 0;

  min-width: 0;
  min-height: 36px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
  text-transform: none;
  letter-spacing: 0;
  flex: 0 0 auto;
}

.chip ion-label {
  margin: 0;
}

/* ============ PAGE ============ */
.all-content {
  --background: #121212;
  color: #fff;
}

.all-wrap {
  max-width: 640px;
  margin: 0 auto;
  padding:
    4px
    max(18px, env(safe-area-inset-right))
    24px
    max(18px, env(safe-area-inset-left));
  box-sizing: border-box;
}

.result-count {
  margin: 8px 2px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--muted);
}

.radio-list {
  padding: 0;
  background: transparent;
  --background: transparent;
}

.error-text {
  padding: 24px;
  color: #ff6b6b;
  text-align: center;
}

/* ============ TABLETTE / DESKTOP ============ */
@media (min-width: 768px) {
  .all-wrap {
    padding-top: 12px;
  }

  .chips {
    justify-content: center;
  }
}
</style>