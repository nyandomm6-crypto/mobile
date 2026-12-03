import { computed, ref } from 'vue';
import { favorisService } from '@/services/favoris.service';
import type { Radio } from '@/types/Radio';

const favorites = ref<Radio[]>([]);
const ids = computed(() => new Set(favorites.value.map((r) => r.id)));

export function useFavoris() {
  async function loadFavoris() {
    try {
      favorites.value = await favorisService.list();
    } catch (e) {
      console.warn('favoris', e);
    }
  }

  const isFavorite = (id: string) => ids.value.has(id);

  async function toggleFavorite(radio: Radio) {
    if (isFavorite(radio.id)) {
      await favorisService.remove(radio.id);
      favorites.value = favorites.value.filter((r) => r.id !== radio.id);
    } else {
      try {
        await favorisService.add(radio.id);
      } catch (e) {
        // 409 = déjà en favori : on ignore
        if ((e as { response?: { status?: number } }).response?.status !== 409) throw e;
      }
      favorites.value = [radio, ...favorites.value.filter((r) => r.id !== radio.id)];
    }
  }

  return { favorites, loadFavoris, isFavorite, toggleFavorite };
}
