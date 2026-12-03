import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { toastController } from '@ionic/vue';
import { collection, deleteDoc, doc, getDocs, limit, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import type { AppNotification } from '@/types/Notification';

let listenersAdded = false;
let currentUid: string | null = null;
let currentToken: string | null = null;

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
  async list(): Promise<AppNotification[]> {
    const uid = auth.currentUser!.uid;
    const [notifs, reads] = await Promise.all([
      getDocs(query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(50))),
      getDocs(collection(db, 'users', uid, 'notificationReads')),
    ]);
    const readIds = new Set(reads.docs.map((d) => d.id));
    return notifs.docs
      .filter((d) => d.data().actif !== false)
      .map((d) => {
        const x = d.data();
        return {
          id: d.id, titre: x.titre, message: x.message,
          radioId: x.radioId ?? undefined, imageUrl: x.imageUrl ?? undefined,
          createdAt: x.createdAt?.toDate ? x.createdAt.toDate().toISOString() : undefined,
          read: readIds.has(d.id),
        };
      });
  },
  async markRead(id: string): Promise<void> {
    await setDoc(doc(db, 'users', auth.currentUser!.uid, 'notificationReads', id), { readAt: serverTimestamp() });
  },
};
