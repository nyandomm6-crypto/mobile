<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="home" href="/tabs/home">
          <ion-icon :icon="home" /><ion-label>Accueil</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="search" href="/tabs/search">
          <ion-icon :icon="search" /><ion-label>Recherche</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="favoris" href="/tabs/favoris">
          <ion-icon :icon="heart" /><ion-label>Favoris</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="notifications" href="/tabs/notifications">
          <ion-icon :icon="notifications" /><ion-label>Notifs</ion-label>
          <ion-badge v-if="unread" color="danger">{{ unread }}</ion-badge>
        </ion-tab-button>
        <ion-tab-button tab="profile" href="/tabs/profile">
          <ion-icon :icon="person" /><ion-label>Profil</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { IonPage, IonTabs, IonRouterOutlet, IonTabBar, IonTabButton, IonIcon, IonLabel, IonBadge } from '@ionic/vue';
import { home, search, heart, notifications, person } from 'ionicons/icons';
import { useNotifications } from '@/composables/useNotifications';

const { unread, load } = useNotifications();
onMounted(load);
</script>
