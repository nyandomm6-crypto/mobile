import { computed, ref } from 'vue';
import { notificationService } from '@/services/notification.service';
import type { AppNotification } from '@/types/Notification';

const items = ref<AppNotification[]>([]);
const unread = computed(() => items.value.filter((n) => !n.read).length);

export function useNotifications() {
  async function load() {
    try {
      items.value = await notificationService.list();
    } catch (e) {
      console.warn('notifications', e);
    }
  }
  async function markRead(n: AppNotification) {
    if (n.read) return;
    n.read = true;
    await notificationService.markRead(n.id).catch(() => (n.read = false));
  }
  return { items, unread, load, markRead };
}
