import { computed, ref } from 'vue';
import type { Unsubscribe } from 'firebase/firestore';
import { userService } from '@/services/user.service';
import { apiError } from '@/services/api.service';
import type { UserProfile } from '@/types/User';

const users = ref<UserProfile[]>([]);
const loading = ref(false);
const error = ref('');

let unsub: Unsubscribe | null = null;
let firstLoad: Promise<void> | null = null;

function subscribe(): Promise<void> {
  if (unsub) return firstLoad ?? Promise.resolve();
  loading.value = users.value.length === 0;
  error.value = '';

  firstLoad = new Promise<void>((resolve) => {
    let first = true;
    unsub = userService.watchAll(
      (items) => {
        users.value = items;
        loading.value = false;
        if (first) { first = false; resolve(); }
      },
      (e) => {
        error.value = apiError(e);
        loading.value = false;
        if (first) { first = false; resolve(); }
      },
    );
  });

  return firstLoad;
}

export function resetUsers() {
  unsub?.();
  unsub = null;
  firstLoad = null;
  users.value = [];
  loading.value = false;
  error.value = '';
}

export function useUsers() {
  async function loadUsers() { await subscribe(); }

  const total = computed(() => users.value.length);
  const activeCount = computed(() => users.value.filter((u) => u.actif).length);
  const adminCount = computed(() => users.value.filter((u) => u.role === 'admin').length);

  return { users, loading, error, loadUsers, resetUsers, total, activeCount, adminCount };
}
