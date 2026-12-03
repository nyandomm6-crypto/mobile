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
import { resetRadio, useRadio } from '@/composables/useRadio';
import { useFavoris } from '@/composables/useFavoris';
import { useNotifications } from '@/composables/useNotifications';
import { resetUsers } from '@/composables/useUsers';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const player = usePlayerStore();

const showMini = computed(() => !!player.current && route.path.startsWith('/tabs'));

const { resetFavoris } = useFavoris();
const { resetNotifications } = useNotifications();
const { loadRadios } = useRadio();

// Change d'utilisateur : on repart des données du bon compte.
// Un écouteur global garde le cache des radios synchronisé (y compris les
// suppressions faites par l'admin), même quand on n'est pas sur une liste.
watch(
  () => auth.user?.uid,
  (uid) => {
    resetRadio();
    resetFavoris();
    resetNotifications();
    resetUsers();
    if (uid) {
      void loadRadios();
      initPush(uid, (radioId) => router.push(`/radio/${radioId}`)).catch(console.error);
    }
  },
  { immediate: true },
);
</script>
