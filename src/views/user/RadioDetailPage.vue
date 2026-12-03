<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/home" text="" />
        </ion-buttons>
        <ion-title>Radio</ion-title>
        <ion-buttons v-if="radio" slot="end">
          <ion-button
            :aria-label="isFavorite(radio.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'"
            :class="{ 'fav-on': isFavorite(radio.id) }"
            @click="toggleFav"
          >
            <ion-icon slot="icon-only" :icon="isFavorite(radio.id) ? heart : heartOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="app-content">
      <LoadingComponent v-if="loading" />
      <p v-else-if="error" class="error-text detail-error">{{ error }}</p>

      <div v-else-if="radio" class="stage">

        <CachedImage
          v-if="radio.imageUrl"
          class="stage-bg"
          :url="radio.imageUrl"
          alt=""
          aria-hidden="true"
        />
        <div class="stage-shade" aria-hidden="true"></div>

        <div class="app-wrap detail">

          <!-- POCHETTE -->
          <CachedImage
            v-if="radio.imageUrl"
            class="cover"
            :url="radio.imageUrl"
            :alt="radio.titre"
          />
          <div v-else class="cover cover-fallback" aria-hidden="true">
            <ion-icon :icon="radioOutline" />
          </div>

          <!-- TITRE + INFOS -->
          <div class="info">
            <h1>{{ radio.titre }}</h1>

            <div class="chips-row">
              <span v-if="radio.pays" class="chip">
                <ion-icon :icon="locationOutline" />{{ radio.pays }}
              </span>
              <span v-if="categoryName(radio.categorieId)" class="chip">
                <ion-icon :icon="musicalNotesOutline" />{{ categoryName(radio.categorieId) }}
              </span>
            </div>

            <p v-if="radio.description" class="app-muted description">{{ radio.description }}</p>
          </div>

          <!-- ACTION -->
          <ion-button expand="block" class="btn btn-primary listen" @click="listen">
            <ion-icon slot="start" :icon="play" />
            Écouter en direct
          </ion-button>

        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonButton, IonIcon, IonContent, onIonViewWillEnter, onIonViewWillLeave,
} from '@ionic/vue';
import type { Unsubscribe } from 'firebase/firestore';
import {
  heart, heartOutline, play, radioOutline, locationOutline, musicalNotesOutline,
} from 'ionicons/icons';
import LoadingComponent from '@/components/LoadingComponent.vue';
import CachedImage from '@/components/CachedImage.vue';
import { radioService } from '@/services/radio.service';
import { apiError } from '@/services/api.service';
import { useRadio } from '@/composables/useRadio';
import { useFavoris } from '@/composables/useFavoris';
import { usePlayerStore } from '@/stores/player.store';
import type { Radio } from '@/types/Radio';

const route = useRoute();
const router = useRouter();
const player = usePlayerStore();
const { categoryName, loadCategories } = useRadio();
const { loadFavoris, isFavorite, toggleFavorite } = useFavoris();
const radio = ref<Radio | null>(null);
const loading = ref(true);
const error = ref('');
let unsubRadio: Unsubscribe | null = null;

onIonViewWillEnter(() => {
  loading.value = true;
  error.value = '';
  radio.value = null;

  const id = route.params.id as string;
  void Promise.all([loadCategories(), loadFavoris()]);

  unsubRadio?.();
  unsubRadio = radioService.watchRadio(
    id,
    (r) => {
      radio.value = r;
      loading.value = false;
      if (!r) error.value = 'Cette radio a été supprimée ou désactivée.';
    },
    (e) => {
      error.value = apiError(e);
      loading.value = false;
    },
  );
});

onIonViewWillLeave(() => {
  unsubRadio?.();
  unsubRadio = null;
});

const toggleFav = () => radio.value && toggleFavorite(radio.value).catch(console.error);

function listen() {
  if (!radio.value) return;
  player.play(radio.value); // appelé dans le geste de l'utilisateur (autoplay)
  router.push(`/player/${radio.value.id}`);
}
</script>

<style scoped>
.detail {
  align-items: center;
  text-align: center;
}

.info {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-3);
}

.chips-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--sp-2);
}

.description {
  max-width: 46ch;
  line-height: 1.5;
}

.listen {
  width: 100%;
  margin-top: auto;
}

.fav-on {
  --color: var(--app-accent);
}

.detail-error {
  padding: var(--sp-4);
  text-align: center;
}
</style>
