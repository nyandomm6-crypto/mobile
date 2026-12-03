<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-title>Tableau de bord</ion-title>
        <ion-buttons slot="end">
          <ion-button aria-label="Profil" router-link="/admin/profile"><ion-icon slot="icon-only" :icon="personCircleOutline" /></ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="app-content">
      <ion-refresher slot="fixed" @ionRefresh="refresh"><ion-refresher-content /></ion-refresher>
      <div class="app-wrap">
        <div class="stats">
          <ion-card class="app-card">
            <ion-card-header><ion-card-title>{{ radios.length }}</ion-card-title><ion-card-subtitle>Radios</ion-card-subtitle></ion-card-header>
          </ion-card>
          <ion-card class="app-card">
            <ion-card-header><ion-card-title>{{ activeCount }}</ion-card-title><ion-card-subtitle>Actives</ion-card-subtitle></ion-card-header>
          </ion-card>
          <ion-card class="app-card">
            <ion-card-header><ion-card-title>{{ userTotal }}</ion-card-title><ion-card-subtitle>Utilisateurs</ion-card-subtitle></ion-card-header>
          </ion-card>
          <ion-card class="app-card">
            <ion-card-header><ion-card-title>{{ userAdmins }}</ion-card-title><ion-card-subtitle>Admins</ion-card-subtitle></ion-card-header>
          </ion-card>
        </div>
        <p v-if="error" class="error-text">{{ error }}</p>
        <p v-if="usersError" class="error-text">{{ usersError }}</p>
        <ion-button expand="block" class="btn btn-primary" router-link="/admin/radios/new"><ion-icon slot="start" :icon="add" /> Ajouter une radio</ion-button>
        <ion-button expand="block" fill="outline" class="btn btn-outline" router-link="/admin/radios">Gérer les radios</ion-button>
        <ion-button expand="block" fill="outline" class="btn btn-outline" router-link="/admin/users"><ion-icon slot="start" :icon="peopleOutline" /> Gérer les utilisateurs</ion-button>
        <!-- <ion-button expand="block" fill="outline" color="medium" @click="seed">Créer les catégories par défaut</ion-button>
        <p v-if="info" style="text-align: center; color: var(--ion-color-success)">{{ info }}</p> -->
        <ion-button expand="block" fill="clear" class="btn btn-ghost" router-link="/tabs/home">Voir l’application côté utilisateur</ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent, IonGrid, IonRow, IonCol, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonRefresher, IonRefresherContent, onIonViewWillEnter } from '@ionic/vue';
import { add, peopleOutline, personCircleOutline } from 'ionicons/icons';
import { useRadio } from '@/composables/useRadio';
import { useUsers } from '@/composables/useUsers';
import { radioService } from '@/services/radio.service';
import { apiError } from '@/services/api.service';

const { radios, error, loadRadios } = useRadio();
const { total: userTotal, adminCount: userAdmins, error: usersError, loadUsers } = useUsers();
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
  await Promise.all([loadRadios(), loadUsers()]);
  (ev.target as any).complete();
}
onIonViewWillEnter(() => Promise.all([loadRadios(), loadUsers()]));
</script>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--sp-3);
}

ion-card-header {
  padding: var(--sp-4);
}

ion-card-title {
  color: var(--app-text);
  font-size: var(--fs-xl);
  font-weight: 800;
}

ion-card-subtitle {
  margin-top: var(--sp-1);
  color: var(--app-text-2);
  font-size: var(--fs-sm);
  font-weight: 600;
  letter-spacing: 0;
  text-transform: none;
}
</style>
