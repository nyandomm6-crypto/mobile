import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import { useAuthStore } from '@/stores/auth.store';
import type { UserProfile } from '@/types/User';

const toIso = (v: any) => (v?.toDate ? v.toDate().toISOString() : v);

function toUser(id: string, d: Record<string, any>): UserProfile {
  return {
    uid: d.uid ?? id,
    nom: d.nom ?? '',
    email: d.email ?? '',
    role: d.role === 'admin' ? 'admin' : 'user',
    photoURL: d.photoURL ?? null,
    actif: d.actif !== false,
    createdAt: toIso(d.createdAt),
    updatedAt: toIso(d.updatedAt),
  };
}

export interface UserStats {
  favoris: number;
  devices: number;
  notificationReads: number;
}

export const userService = {
  watchAll(onData: (users: UserProfile[]) => void, onError?: (e: unknown) => void): Unsubscribe {
    return onSnapshot(
      collection(db, 'users'),
      (snap) => {
        const users = snap.docs.map((d) => toUser(d.id, d.data()));
        users.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
        onData(users);
      },
      (e) => onError?.(e),
    );
  },

  watchById(uid: string, onData: (user: UserProfile | null) => void, onError?: (e: unknown) => void): Unsubscribe {
    return onSnapshot(
      doc(db, 'users', uid),
      (snap) => onData(snap.exists() ? toUser(snap.id, snap.data()) : null),
      (e) => onError?.(e),
    );
  },

  async getStats(uid: string): Promise<UserStats> {
    const [favoris, devices, notificationReads] = await Promise.all([
      getDocs(collection(db, 'users', uid, 'favoris')).then((s) => s.size).catch(() => 0),
      getDocs(collection(db, 'users', uid, 'devices')).then((s) => s.size).catch(() => 0),
      getDocs(collection(db, 'users', uid, 'notificationReads')).then((s) => s.size).catch(() => 0),
    ]);
    return { favoris, devices, notificationReads };
  },

  async setActif(uid: string, actif: boolean): Promise<void> {
    const auth = useAuthStore();
    if (uid === auth.user?.uid) throw new Error('Vous ne pouvez pas désactiver votre propre compte.');
    await updateDoc(doc(db, 'users', uid), { actif, updatedAt: serverTimestamp() });
  },

  async setRole(uid: string, role: 'admin' | 'user'): Promise<void> {
    const auth = useAuthStore();
    if (uid === auth.user?.uid) throw new Error('Vous ne pouvez pas modifier votre propre rôle.');
    await updateDoc(doc(db, 'users', uid), { role, updatedAt: serverTimestamp() });
    const adminRef = doc(db, 'admins', uid);
    if (role === 'admin') {
      await setDoc(adminRef, { uid, createdAt: serverTimestamp() }, { merge: true });
    } else {
      await deleteDoc(adminRef);
    }
  },

  /** Supprime uniquement le document Firestore (Auth nécessite Admin SDK). */
  async removeProfile(uid: string): Promise<void> {
    const auth = useAuthStore();
    if (uid === auth.user?.uid) throw new Error('Vous ne pouvez pas supprimer votre propre compte.');
    await deleteDoc(doc(db, 'users', uid));
    await deleteDoc(doc(db, 'admins', uid)).catch(() => undefined);
  },
};
