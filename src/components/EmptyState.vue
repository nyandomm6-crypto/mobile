<template>
  <div class="center-box">
    <ion-icon :icon="icon" class="empty-icon" />
    <p>{{ message }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { radioOutline } from 'ionicons/icons';

withDefaults(defineProps<{ message: string; icon?: string }>(), { icon: radioOutline });
</script>

<style scoped>
.empty-icon {
  font-size: 56px;
  color: var(--app-text-3);
}
</style>
