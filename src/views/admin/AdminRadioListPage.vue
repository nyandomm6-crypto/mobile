<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button default-href="/admin" text="" /></ion-buttons>
        <ion-title>Radios</ion-title>
        <ion-buttons slot="end">
          <ion-button aria-label="Ajouter une radio" router-link="/admin/radios/new"><ion-icon slot="icon-only" :icon="add" /></ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="app-content">
      <div class="app-wrap">
        <LoadingComponent v-if="loading && !radios.length" />
        <p v-else-if="error" class="error-text">{{ error }}</p>
        <EmptyState v-else-if="!radios.length" message="Aucune radio. Ajoutez la première !" />
        <ion-list v-else class="app-list" lines="none">
          <ion-item v-for="r in radios" :key="r.id" lines="none" class="app-item">
            <ion-thumbnail slot="start"><CachedImage :url="r.imageUrl" :alt="r.titre" /></ion-thumbnail>
            <ion-label>
              <h2>{{ r.titre }}</h2>
              <p>{{ r.pays }} · {{ categoryName(r.categorieId) }}</p>
              <p><ion-badge :color="r.actif ? 'success' : 'medium'">{{ r.actif ? 'Active' : 'Désactivée' }}</ion-badge></p>
            </ion-label>
            <ion-button slot="end" fill="clear" class="btn-icon" aria-label="Modifier" @click="router.push(`/admin/radios/${r.id}/edit`)">
              <ion-icon slot="icon-only" :icon="createOutline" />
            </ion-button>
            <ion-button slot="end" fill="clear" class="btn-icon is-danger" aria-label="Supprimer" @click="confirmDelete(r)">
              <ion-icon slot="icon-only" :icon="trashOutline" />
            </ion-button>
          </ion-item>
        </ion-list>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton, IonIcon, IonContent, IonList, IonItem, IonThumbnail, IonLabel, IonBadge, alertController, toastController, onIonViewWillEnter } from '@ionic/vue';
import { add, createOutline, trashOutline } from 'ionicons/icons';
import EmptyState from '@/components/EmptyState.vue';
import LoadingComponent from '@/components/LoadingComponent.vue';
import CachedImage from '@/components/CachedImage.vue';
import { useRadio } from '@/composables/useRadio';
import { radioService } from '@/services/radio.service';
import { apiError } from '@/services/api.service';
import type { Radio } from '@/types/Radio';

const router = useRouter();
const { radios, loading, error, loadRadios, loadCategories, categoryName } = useRadio();

onIonViewWillEnter(() => Promise.all([loadRadios(), loadCategories()]));

async function confirmDelete(r: Radio) {
  const alert = await alertController.create({
    header: 'Supprimer la radio ?',
    message: `« ${r.titre} » sera définitivement supprimée.`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      {
        text: 'Supprimer',
        role: 'destructive',
        handler: async () => {
          try {
            await radioService.remove(r.id);
            await loadRadios();
          } catch (e) {
            (await toastController.create({ message: apiError(e), duration: 3000, color: 'danger' })).present();
          }
        },
      },
    ],
  });
  await alert.present();
}
</script>

<style scoped>
ion-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

ion-badge {
  padding: 4px var(--sp-2);
  border-radius: var(--radius-pill);
  font-size: var(--fs-xs);
  font-weight: 700;
}
</style>
