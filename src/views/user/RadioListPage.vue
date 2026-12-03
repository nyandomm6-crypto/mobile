<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/home" text="" />
        </ion-buttons>
        <ion-title>Toutes les radios</ion-title>
      </ion-toolbar>

      <ion-toolbar>
        <ion-segment v-model="cat" scrollable class="chips" mode="md">
          <ion-segment-button value="" class="seg">
            <ion-label>Toutes</ion-label>
          </ion-segment-button>
          <ion-segment-button v-for="c in categories" :key="c.id" :value="c.id" class="seg">
            <ion-label>{{ c.nom }}</ion-label>
          </ion-segment-button>
        </ion-segment>
      </ion-toolbar>
    </ion-header>

    <ion-content class="app-content">
      <div class="app-wrap">

        <LoadingComponent v-if="loading && !radios.length" />
        <p v-else-if="error" class="error-text">{{ error }}</p>
        <EmptyState v-else-if="!filtered.length" message="Aucune radio dans cette catégorie." />

        <template v-else>
          <p class="app-count">
            {{ filtered.length }} {{ filtered.length > 1 ? 'radios' : 'radio' }}
            <template v-if="cat">· {{ categoryName(cat) }}</template>
          </p>

          <ion-list class="app-list" lines="none">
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
/* Filtres : pastilles de même hauteur que les champs compacts */
.chips {
  --background: transparent;
  min-height: 0;
  padding: 0 var(--sp-2);
  gap: var(--sp-2);
}

.seg {
  --background: var(--app-surface-2);
  --background-checked: var(--app-text);
  --background-hover: var(--app-surface-2);
  --color: var(--app-text);
  --color-checked: var(--app-accent-contrast);
  --color-focused: var(--app-text);
  --indicator-height: 0;
  --indicator-color: transparent;
  --border-radius: var(--radius-pill);
  --padding-start: var(--sp-4);
  --padding-end: var(--sp-4);
  --padding-top: 0;
  --padding-bottom: 0;
  min-width: 0;
  min-height: 40px;
  flex: 0 0 auto;
  border-radius: var(--radius-pill);
  font-size: var(--fs-sm);
  font-weight: 600;
  letter-spacing: 0;
  text-transform: none;
}

.seg ion-label {
  margin: 0;
}
</style>
