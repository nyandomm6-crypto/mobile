<template>
  <div class="center-box">
    <ion-icon :icon="icon" style="font-size: 56px" />
    <p>{{ message }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { radioOutline } from 'ionicons/icons';

withDefaults(defineProps<{ message: string; icon?: string }>(), { icon: radioOutline });
</script>
