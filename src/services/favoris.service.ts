import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { toRadio } from './radio.service';
import type { Radio } from '@/types/Radio';

const col = () => collection(db, 'users', auth.currentUser!.uid, 'favoris');

export const favorisService = {
  async list(): Promise<Radio[]> {
    const snap = await getDocs(col());
    const radios = await Promise.all(
      snap.docs.map(async (d) => {
        try {
          const r = await getDoc(doc(db, 'radios', d.id));
          return r.exists() && r.data().actif === true ? toRadio(r.id, r.data()) : null;
        } catch {
          return null; // radio supprimée ou désactivée
        }
      }),
    );
    return radios.filter((r): r is Radio => r !== null);
  },

  async add(radioId: string): Promise<void> {
    const ref = doc(col(), radioId);
    if ((await getDoc(ref)).exists()) return; // pas de doublon
    await setDoc(ref, { radioId, createdAt: serverTimestamp() });
  },

  async remove(radioId: string): Promise<void> {
    await deleteDoc(doc(col(), radioId));
  },
};
