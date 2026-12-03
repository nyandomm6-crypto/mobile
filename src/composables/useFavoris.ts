import { computed, ref } from 'vue';
import type { Unsubscribe } from 'firebase/firestore';
import { auth } from '@/services/firebase';
import { favorisService } from '@/services/favoris.service';
import { useRadio } from '@/composables/useRadio';
import type { Radio } from '@/types/Radio';

const favoriteIds = ref<Set<string>>(new Set());
let unsub: Unsubscribe | null = null;
let subUid = '';

const { radios } = useRadio();

// Les favoris sont recalculés à partir de la liste des radios déjà synchronisée :
// aucun téléchargement supplémentaire, et une radio supprimée disparaît d'office.
const favorites = computed<Radio[]>(() =>
  radios.value.filter((r) => r.actif === true && favoriteIds.value.has(r.id)),
);

function resetFavoris() {
  unsub?.();
  unsub = null;
  subUid = '';
  favoriteIds.value = new Set();
}

export function useFavoris() {
  async function loadFavoris() {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      resetFavoris();
      return;
    }
    if (unsub && subUid === uid) return;

    unsub?.();
    subUid = uid;
    unsub = favorisService.watch(
      uid,
      (ids) => {
        favoriteIds.value = new Set(ids);
      },
      (e) => console.warn('favoris', e),
    );
  }

  const isFavorite = (id: string) => favoriteIds.value.has(id);

  async function toggleFavorite(radio: Radio) {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Vous devez être connecté.');

    const wasFavorite = favoriteIds.value.has(radio.id);
    const next = new Set(favoriteIds.value);
    if (wasFavorite) next.delete(radio.id);
    else next.add(radio.id);
    favoriteIds.value = next;

    try {
      if (wasFavorite) await favorisService.remove(radio.id);
      else await favorisService.add(radio.id);
    } catch (e) {
      // En cas d'erreur réseau, on remet l'état précédent.
      const rollback = new Set(favoriteIds.value);
      if (wasFavorite) rollback.add(radio.id);
      else rollback.delete(radio.id);
      favoriteIds.value = rollback;
      throw e;
    }
  }

  return { favorites, loadFavoris, isFavorite, toggleFavorite, resetFavoris };
}
