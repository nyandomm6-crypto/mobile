import { storeToRefs } from 'pinia';
import { useAuthStore } from '@/stores/auth.store';

export function useAuth() {
  const store = useAuthStore();
  const { user, isAdmin } = storeToRefs(store);
  return { user, isAdmin, store };
}
