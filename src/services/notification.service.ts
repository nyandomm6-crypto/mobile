import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { toastController } from '@ionic/vue';
import {
  collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, type Unsubscribe,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import type { AppNotification } from '@/types/Notification';

let listenersAdded = false;
let currentUid: string | null = null;
let currentToken: string | null = null;

interface RawNotification {
  titre?: string;
  message?: string;
  radioId?: string;
  imageUrl?: string;
  createdAt?: { toDate?: () => Date };
  actif?: boolean;
}

function toAppNotification(id: string, data: RawNotification, readIds: Set<string>): AppNotification | null {
  if (data.actif === false) return null;
  return {
    id,
    titre: data.titre ?? '',
    message: data.message ?? '',
    radioId: data.radioId,
    imageUrl: data.imageUrl,
    createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
    read: readIds.has(id),
  };
}

async function saveToken(token: string) {
  if (!currentUid) return;
  currentToken = token;
  await setDoc(
    doc(db, 'users', currentUid, 'devices', token),
    { fcmToken: token, platform: 'android', createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
    { merge: true },
  );
}

/** Enregistre l'appareil pour les notifications push (Android natif uniquement). */
export async function initPush(uid: string, onOpenRadio: (radioId: string) => void) {
  if (!Capacitor.isNativePlatform()) return;
  currentUid = uid;

  const perm = await PushNotifications.requestPermissions();
  if (perm.receive !== 'granted') return;

  if (!listenersAdded) {
    listenersAdded = true;
    await PushNotifications.addListener('registration', (t) => saveToken(t.value).catch(console.error));
    await PushNotifications.addListener('registrationError', (e) => console.error('Push error', e));
    await PushNotifications.addListener('pushNotificationReceived', async (n) => {
      const toast = await toastController.create({
        header: n.title ?? 'Radio Live',
        message: n.body,
        duration: 4000,
        position: 'top',
      });
      await toast.present();
    });
    await PushNotifications.addListener('pushNotificationActionPerformed', (a) => {
      const radioId = a.notification.data?.radioId as string | undefined;
      if (radioId) onOpenRadio(radioId);
    });
  }
  await PushNotifications.register();
}

/** Supprime le token de l'appareil à la déconnexion (plus de notifications pour ce compte). */
export async function unregisterDevice() {
  if (currentUid && currentToken) {
    try {
      await deleteDoc(doc(db, 'users', currentUid, 'devices', currentToken));
    } catch (e) {
      console.warn('unregisterDevice', e);
    }
  }
  currentUid = null;
  currentToken = null;
}

export const notificationService = {
  /** Écoute les notifications (cache local + synchronisation temps réel). */
  watch(uid: string, onData: (items: AppNotification[]) => void, onError?: (e: unknown) => void): Unsubscribe {
    let raw: Array<{ id: string; data: RawNotification }> = [];
    let readIds = new Set<string>();

    const emit = () => {
      onData(
        raw
          .map(({ id, data }) => toAppNotification(id, data, readIds))
          .filter((n): n is AppNotification => n !== null),
      );
    };

    const unsubNotifs = onSnapshot(
      query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(50)),
      (snap) => {
        raw = snap.docs.map((d) => ({ id: d.id, data: d.data() as RawNotification }));
        emit();
      },
      (e) => onError?.(e),
    );

    const unsubReads = onSnapshot(
      collection(db, 'users', uid, 'notificationReads'),
      (snap) => {
        readIds = new Set(snap.docs.map((d) => d.id));
        emit();
      },
      (e) => onError?.(e),
    );

    return () => {
      unsubNotifs();
      unsubReads();
    };
  },

  async markRead(id: string): Promise<void> {
    await setDoc(doc(db, 'users', auth.currentUser!.uid, 'notificationReads', id), { readAt: serverTimestamp() });
  },
};
