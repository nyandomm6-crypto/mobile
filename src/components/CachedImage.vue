<template>
  <img :src="displaySrc" :alt="alt" @error="onError" v-bind="$attrs" />
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { imageCache } from '@/services/image-cache.service';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{ url?: string | null; alt?: string; fallback?: string }>(),
  {
    url: '',
    alt: '',
    fallback: '/logo-fallback.svg',
  },
);

// Pixel transparent affiché pendant le chargement (évite un flash du logo).
const TRANSPARENT = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';

const resolved = ref('');
const failed = ref(false);
let acquiredUrl: string | null = null;
let requestId = 0;

const displaySrc = computed(() => {
  if (resolved.value) return resolved.value;
  if (!props.url) return props.fallback;
  return failed.value ? props.fallback : TRANSPARENT;
});

function releaseCurrent() {
  if (acquiredUrl) {
    imageCache.release(acquiredUrl);
    acquiredUrl = null;
  }
}

async function load(url: string) {
  const id = ++requestId;
  releaseCurrent();
  failed.value = false;
  resolved.value = '';

  if (!url) return;

  const src = await imageCache.acquire(url);

  // L'URL a changé pendant le chargement : on annule cette requête.
  if (id !== requestId) {
    if (src !== url) imageCache.release(url);
    return;
  }

  // Image non mise en cache (CORS, cache indisponible, blob local…) :
  // on affiche directement l'URL d'origine.
  if (src === url) {
    acquiredUrl = /^https?:\/\//i.test(url) ? null : url;
    resolved.value = url;
    return;
  }

  acquiredUrl = url;
  resolved.value = src;
}

function onError() {
  // Le blob local a échoué : on retente l'URL d'origine une fois.
  if (!failed.value && props.url && resolved.value !== props.url) {
    failed.value = true;
    releaseCurrent();
    resolved.value = props.url;
    return;
  }

  resolved.value = props.fallback;
}

watch(() => props.url, (url) => void load(url ?? ''), { immediate: true });
onBeforeUnmount(releaseCurrent);
</script>
