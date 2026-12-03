import { ref } from 'vue';
import type { Unsubscribe } from 'firebase/firestore';
import { radioService } from '@/services/radio.service';
import { apiError } from '@/services/api.service';
import { imageCache } from '@/services/image-cache.service';
import { useAuthStore } from '@/stores/auth.store';
import type { Categorie, Radio } from '@/types/Radio';

// État partagé entre les pages
const radios = ref<Radio[]>([]);
const categories = ref<Categorie[]>([]);
const loading = ref(false);
const error = ref('');

let radiosUnsub: Unsubscribe | null = null;
let radiosKey = '';
let radiosFirstLoad: Promise<void> | null = null;

let categoriesUnsub: Unsubscribe | null = null;
let categoriesFirstLoad: Promise<void> | null = null;

// URLs d'images déjà vues : permet de supprimer du cache celles qui disparaissent.
let knownImageUrls = new Set<string>();
// Purge des images orphelines : une seule fois par session, après la première
// réponse du serveur (couvre aussi les suppressions faites app fermée).
let imageCachePruned = false;

function trackImages(next: Radio[]) {
  const current = new Set(
    next.map((r) => r.imageUrl).filter((url): url is string => !!url && /^https?:\/\//i.test(url)),
  );
  const removed = [...knownImageUrls].filter((url) => !current.has(url));
  knownImageUrls = current;
  if (!imageCachePruned) {
    imageCachePruned = true;
    void imageCache.prune(current);
  }
  if (removed.length) void imageCache.remove(removed);
}

function subscribeRadios(): Promise<void> {
  const isAdmin = useAuthStore().isAdmin;
  const key = isAdmin ? 'admin' : 'user';

  if (radiosUnsub && radiosKey === key) return radiosFirstLoad ?? Promise.resolve();

  radiosUnsub?.();
  radiosKey = key;
  error.value = '';
  loading.value = radios.value.length === 0;

  radiosFirstLoad = new Promise<void>((resolve) => {
    let first = true;
    radiosUnsub = radioService.watchRadios(
      isAdmin,
      (items, fromCache) => {
        radios.value = items;

        // Une suppression ne devient définitive qu'avec la confirmation du serveur.
        if (!fromCache) trackImages(items);

        if (fromCache && !items.length && navigator.onLine) {
          // Premier snapshot vide venant du cache : on attend la réponse serveur.
          loading.value = true;
          return;
        }

        if (fromCache && !items.length && !navigator.onLine) {
          error.value = 'Hors ligne : aucune donnée enregistrée. Connectez-vous une première fois à Internet.';
        } else {
          error.value = '';
        }

        loading.value = false;
        if (first) {
          first = false;
          resolve();
        }
      },
      (e) => {
        error.value = apiError(e);
        loading.value = false;
        if (first) {
          first = false;
          resolve();
        }
      },
    );
  });

  return radiosFirstLoad;
}

function subscribeCategories(): Promise<void> {
  if (categoriesUnsub) return categoriesFirstLoad ?? Promise.resolve();

  categoriesFirstLoad = new Promise<void>((resolve) => {
    let first = true;
    categoriesUnsub = radioService.watchCategories(
      (items) => {
        categories.value = items;
        if (first) {
          first = false;
          resolve();
        }
      },
      (e) => {
        console.warn('categories', e);
        if (first) {
          first = false;
          resolve();
        }
      },
    );
  });

  return categoriesFirstLoad;
}

export function resetRadio() {
  radiosUnsub?.();
  radiosUnsub = null;
  radiosKey = '';
  radiosFirstLoad = null;

  categoriesUnsub?.();
  categoriesUnsub = null;
  categoriesFirstLoad = null;

  radios.value = [];
  categories.value = [];
  loading.value = false;
  error.value = '';
  knownImageUrls = new Set();
  imageCachePruned = false;
}

export function useRadio() {
  async function loadRadios() {
    await subscribeRadios();
  }

  async function loadCategories() {
    await subscribeCategories();
  }

  function categoryName(id: string): string {
    return categories.value.find((c) => c.id === id)?.nom ?? '';
  }

  return { radios, categories, loading, error, loadRadios, loadCategories, categoryName };
}
