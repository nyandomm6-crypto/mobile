import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, type Unsubscribe } from 'firebase/firestore';
import { auth, db } from './firebase';

const col = () => collection(db, 'users', auth.currentUser!.uid, 'favoris');

export const favorisService = {
  /** Écoute les favoris de l'utilisateur (cache local + synchronisation). */
  watch(uid: string, onData: (ids: string[]) => void, onError?: (e: unknown) => void): Unsubscribe {
    return onSnapshot(
      collection(db, 'users', uid, 'favoris'),
      (snap) => onData(snap.docs.map((d) => d.id)),
      (e) => onError?.(e),
    );
  },

  async add(radioId: string): Promise<void> {
    // setDoc est idempotent : pas besoin d'une lecture supplémentaire.
    await setDoc(doc(col(), radioId), { radioId, createdAt: serverTimestamp() });
  },

  async remove(radioId: string): Promise<void> {
    await deleteDoc(doc(col(), radioId));
  },
};
