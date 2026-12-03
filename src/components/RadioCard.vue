<template>
  <ion-item button :detail="false" lines="full" @click="emit('select', radio)">
    <ion-thumbnail slot="start"><img :src="radio.imageUrl" :alt="radio.titre" @error="onImgError" /></ion-thumbnail>
    <ion-label>
      <h2>{{ radio.titre }}</h2>
      <p>{{ radio.pays }}<span v-if="categoryName"> · {{ categoryName }}</span></p>
    </ion-label>
    <ion-button v-if="showFavorite" slot="end" fill="clear" @click.stop="emit('toggleFavorite', radio)">
      <ion-icon slot="icon-only" :icon="favorite ? heart : heartOutline" color="danger" />
    </ion-button>
  </ion-item>
</template>

<script setup lang="ts">
import { IonItem, IonThumbnail, IonLabel, IonButton, IonIcon } from '@ionic/vue';
import { heart, heartOutline } from 'ionicons/icons';
import type { Radio } from '@/types/Radio';

withDefaults(defineProps<{ radio: Radio; favorite?: boolean; showFavorite?: boolean; categoryName?: string }>(), {
  favorite: false,
  showFavorite: true,
  categoryName: '',
});
const emit = defineEmits<{ (e: 'select', r: Radio): void; (e: 'toggleFavorite', r: Radio): void }>();

/** Affiche le logo local si l'image distante est cassée (favicon importé, etc.). */
function onImgError(event: Event) {
  const img = event.target as HTMLImageElement;
  img.onerror = null;
  img.src = '/logo-fallback.svg';
}
</script>
