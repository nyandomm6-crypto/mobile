<template>
  <ion-page>
    <ion-header class="ion-no-border search-header">
      <ion-toolbar class="search-toolbar title-toolbar">
        <ion-title>
          <span class="brand">
            <span class="brand-dot" aria-hidden="true"></span>
            Recherche
          </span>
        </ion-title>
      </ion-toolbar>
      <ion-toolbar class="search-toolbar bar-toolbar">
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

    <ion-content class="search-content">
      <div class="search-wrap">

        <p v-if="results.length" class="result-count">
          {{ results.length }} {{ results.length > 1 ? 'radios' : 'radio' }}
          <template v-if="query.trim()">pour « {{ query.trim() }} »</template>
        </p>

        <EmptyState v-if="!results.length" message="Aucune radio trouvée." />

        <ion-list v-else class="radio-list" lines="none">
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
/* ============ THÈME ============ */
.search-header,
.search-toolbar,
.search-content {
  --green: #1ed760;
  --muted: #aaa;
}

/* ============ BARRES DU HAUT ============ */
.search-toolbar {
  --background: #121212;
  --color: #fff;
  --border-width: 0;
}

.title-toolbar {
  padding-top: env(safe-area-inset-top);
}

.bar-toolbar {
  --min-height: 0;
  padding-bottom: 6px;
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

/* Barre de recherche : pilule sombre, accent vert */
.search-input {
  --background: #2a2a2a;
  --color: #fff;
  --placeholder-color: #8a8a8a;
  --placeholder-opacity: 1;
  --icon-color: #aaa;
  --clear-button-color: #aaa;
  --border-radius: 999px;
  --box-shadow: none;
  padding: 4px 14px;
}

/* ============ PAGE ============ */
.search-content {
  --background: #121212;
  color: #fff;
}

.search-wrap {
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
  margin: 6px 2px 8px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.radio-list {
  padding: 0;
  background: transparent;
  --background: transparent;
}

/* ============ TABLETTE / DESKTOP ============ */
@media (min-width: 768px) {
  .search-wrap {
    padding-top: 12px;
  }
}
</style>