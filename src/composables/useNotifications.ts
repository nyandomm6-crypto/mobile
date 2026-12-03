import { computed, ref } from 'vue';
import type { Unsubscribe } from 'firebase/firestore';
import { auth } from '@/services/firebase';
import { notificationService } from '@/services/notification.service';
import type { AppNotification } from '@/types/Notification';

const items = ref<AppNotification[]>([]);
const unread = computed(() => items.value.filter((n) => !n.read).length);

let unsub: Unsubscribe | null = null;
let subUid = '';

function resetNotifications() {
  unsub?.();
  unsub = null;
  subUid = '';
  items.value = [];
}

export function useNotifications() {
  async function load() {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      resetNotifications();
      return;
    }
    if (unsub && subUid === uid) return;

    unsub?.();
    subUid = uid;
    unsub = notificationService.watch(
      uid,
      (list) => {
        items.value = list;
      },
      (e) => console.warn('notifications', e),
    );
  }

  async function markRead(n: AppNotification) {
    if (n.read) return;
    n.read = true;
    await notificationService.markRead(n.id).catch(() => (n.read = false));
  }

  return { items, unread, load, markRead, resetNotifications };
}
