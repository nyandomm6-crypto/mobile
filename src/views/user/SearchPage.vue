<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-title>Recherche</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-searchbar
          v-model="query"
          class="search-input"
          placeholder="Nom, pays, description…"
          :debounce="150"
          :search-icon="searchOutline"
          enterkeyhint="search"
        />
      </ion-toolbar>
    </ion-header>

    <ion-content class="app-content">
      <div class="app-wrap">

        <p v-if="results.length" class="app-count">
          {{ results.length }} {{ results.length > 1 ? 'radios' : 'radio' }}
          <template v-if="query.trim()">pour « {{ query.trim() }} »</template>
        </p>

        <EmptyState v-if="!results.length" message="Aucune radio trouvée." />

        <ion-list v-else class="app-list" lines="none">
          <RadioCard
            v-for="r in results" :key="r.id" :radio="r"
            :favorite="isFavorite(r.id)" :category-name="categoryName(r.categorieId)"
            @select="open" @toggle-favorite="toggle"
          />
        </ion-list>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonSearchbar, IonContent, IonList, onIonViewWillEnter } from '@ionic/vue';
import { searchOutline } from 'ionicons/icons';
import RadioCard from '@/components/RadioCard.vue';
import EmptyState from '@/components/EmptyState.vue';
import { useRadio } from '@/composables/useRadio';
import { useFavoris } from '@/composables/useFavoris';
import type { Radio } from '@/types/Radio';

const router = useRouter();
const { radios, loadRadios, loadCategories, categoryName } = useRadio();
const { loadFavoris, isFavorite, toggleFavorite } = useFavoris();
const query = ref('');

const results = computed(() => {
  const q = (query.value ?? '').trim().toLowerCase();
  if (!q) return radios.value;
  return radios.value.filter((r) =>
    [r.titre, r.pays, r.description ?? '', categoryName(r.categorieId)].some((v) => v.toLowerCase().includes(q)),
  );
});

const open = (r: Radio) => router.push(`/radio/${r.id}`);
const toggle = (r: Radio) => toggleFavorite(r).catch(console.error);
onIonViewWillEnter(() => Promise.all([loadRadios(), loadCategories(), loadFavoris()]));
</script>

<style scoped>
.search-input {
  --background: var(--app-surface);
  --color: var(--app-text);
  --placeholder-color: var(--app-text-3);
  --placeholder-opacity: 1;
  --icon-color: var(--app-text-2);
  --clear-button-color: var(--app-text-2);
  --border-radius: var(--radius-pill);
  --box-shadow: none;
  padding: 0 var(--sp-2);
  height: var(--btn-h);
  font-size: var(--fs-md);
}
</style>
