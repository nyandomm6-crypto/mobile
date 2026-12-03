<template>
  <ion-page>
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button default-href="/admin" text="" /></ion-buttons>
        <ion-title>Profil administrateur</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="app-content"><ProfileForm /></ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent } from '@ionic/vue';
import ProfileForm from '@/components/ProfileForm.vue';
</script>
