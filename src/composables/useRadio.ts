import { ref } from 'vue';
import { radioService } from '@/services/radio.service';
import { apiError } from '@/services/api.service';
import type { Categorie, Radio } from '@/types/Radio';

// État partagé entre les pages
const radios = ref<Radio[]>([]);
const categories = ref<Categorie[]>([]);
const loading = ref(false);
const error = ref('');

export function useRadio() {
  async function loadRadios() {
    loading.value = true;
    error.value = '';
    try {
      radios.value = await radioService.list();
    } catch (e) {
      error.value = apiError(e);
    } finally {
      loading.value = false;
    }
  }

  async function loadCategories() {
    try {
      categories.value = await radioService.categories();
    } catch (e) {
      console.warn('categories', e);
    }
  }

  function categoryName(id: string): string {
    return categories.value.find((c) => c.id === id)?.nom ?? '';
  }

  return { radios, categories, loading, error, loadRadios, loadCategories, categoryName };
}
