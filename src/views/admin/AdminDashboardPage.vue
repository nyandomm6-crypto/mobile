<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Tableau de bord</ion-title>
        <ion-buttons slot="end">
          <ion-button router-link="/admin/profile"><ion-icon slot="icon-only" :icon="personCircleOutline" /></ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-refresher slot="fixed" @ionRefresh="refresh"><ion-refresher-content /></ion-refresher>
      <ion-grid>
        <ion-row>
          <ion-col>
            <ion-card><ion-card-header><ion-card-title>{{ radios.length }}</ion-card-title><ion-card-subtitle>Radios</ion-card-subtitle></ion-card-header></ion-card>
          </ion-col>
          <ion-col>
            <ion-card><ion-card-header><ion-card-title>{{ activeCount }}</ion-card-title><ion-card-subtitle>Actives</ion-card-subtitle></ion-card-header></ion-card>
          </ion-col>
        </ion-row>
      </ion-grid>
      <p v-if="error" class="error-text">{{ error }}</p>
      <ion-button expand="block" router-link="/admin/radios/new"><ion-icon slot="start" :icon="add" /> Ajouter une radio</ion-button>
      <ion-button expand="block" fill="outline" router-link="/admin/import"><ion-icon slot="start" :icon="cloudDownloadOutline" /> Importer des radios</ion-button>
      <ion-button expand="block" fill="outline" router-link="/admin/radios">Gérer les radios</ion-button>
      <ion-button expand="block" fill="outline" color="medium" @click="seed">Créer les catégories par défaut</ion-button>
      <p v-if="info" style="text-align: center; color: var(--ion-color-success)">{{ info }}</p>
      <ion-button expand="block" fill="clear" router-link="/tabs/home">Voir l’application côté utilisateur</ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent, IonGrid, IonRow, IonCol, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonRefresher, IonRefresherContent, onIonViewWillEnter } from '@ionic/vue';
import { add, cloudDownloadOutline, personCircleOutline } from 'ionicons/icons';
import { useRadio } from '@/composables/useRadio';
import { radioService } from '@/services/radio.service';
import { apiError } from '@/services/api.service';

const { radios, error, loadRadios } = useRadio();
const info = ref('');
const activeCount = computed(() => radios.value.filter((r) => r.actif).length);

async function seed() {
  try {
    await radioService.seedCategories();
    info.value = 'Catégories créées.';
  } catch (e) {
    info.value = apiError(e);
  }
}

async function refresh(ev: CustomEvent) {
  await loadRadios();
  (ev.target as any).complete();
}
onIonViewWillEnter(loadRadios);
</script>
