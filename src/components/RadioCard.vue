<template>
  <ion-item button :detail="false" lines="none" class="app-item" @click="emit('select', radio)">
    <ion-thumbnail slot="start"><CachedImage :url="radio.imageUrl" :alt="radio.titre" /></ion-thumbnail>
    <ion-label>
      <h2>{{ radio.titre }}</h2>
      <p>{{ radio.pays }}<span v-if="categoryName"> · {{ categoryName }}</span></p>
    </ion-label>
    <ion-button
      v-if="showFavorite"
      slot="end"
      fill="clear"
      class="btn-icon"
      :class="{ 'is-accent': favorite }"
      :aria-label="favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'"
      @click.stop="emit('toggleFavorite', radio)"
    >
      <ion-icon slot="icon-only" :icon="favorite ? heart : heartOutline" />
    </ion-button>
  </ion-item>
</template>

<script setup lang="ts">
import { IonItem, IonThumbnail, IonLabel, IonButton, IonIcon } from '@ionic/vue';
import { heart, heartOutline } from 'ionicons/icons';
import CachedImage from '@/components/CachedImage.vue';
import type { Radio } from '@/types/Radio';

withDefaults(defineProps<{ radio: Radio; favorite?: boolean; showFavorite?: boolean; categoryName?: string }>(), {
  favorite: false,
  showFavorite: true,
  categoryName: '',
});
const emit = defineEmits<{ (e: 'select', r: Radio): void; (e: 'toggleFavorite', r: Radio): void }>();
</script>

<style scoped>
ion-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
