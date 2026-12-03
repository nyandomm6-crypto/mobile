<template>
  <ion-app :class="{ 'has-mini-player': showMini }">
    <ion-router-outlet />
    <MiniPlayer v-if="showMini" />
  </ion-app>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonApp, IonRouterOutlet } from '@ionic/vue';
import MiniPlayer from '@/components/MiniPlayer.vue';
import { useAuthStore } from '@/stores/auth.store';
import { usePlayerStore } from '@/stores/player.store';
import { initPush } from '@/services/notification.service';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const player = usePlayerStore();

const showMini = computed(() => !!player.current && route.path.startsWith('/tabs'));

// Enregistre l'appareil pour les notifications push dès qu'un utilisateur est connecté
watch(
  () => auth.user?.uid,
  (uid) => {
    if (uid) initPush(uid, (radioId) => router.push(`/radio/${radioId}`)).catch(console.error);
  },
  { immediate: true },
);
</script>
