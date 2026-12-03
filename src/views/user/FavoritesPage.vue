<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-title>Mes favoris</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="app-content">
      <div class="app-wrap">

        <p v-if="favorites.length" class="app-count">
          {{ favorites.length }} {{ favorites.length > 1 ? 'radios' : 'radio' }}
        </p>

        <EmptyState
          v-if="!favorites.length"
          message="Vous n’avez pas encore de radio favorite."
          :icon="heartOutline"
        />

        <ion-list v-else class="app-list" lines="none">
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
const { categoryName, loadRadios, loadCategories } = useRadio();
const open = (r: Radio) => router.push(`/radio/${r.id}`);
const toggle = (r: Radio) => toggleFavorite(r).catch(console.error);
onIonViewWillEnter(() => Promise.all([loadRadios(), loadFavoris(), loadCategories()]));
</script>
