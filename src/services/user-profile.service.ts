import { doc, getDoc, onSnapshot, type Unsubscribe } from 'firebase/firestore';
import { db } from './firebase';

export interface CurrentUserProfile {
  actif: boolean;
  role: 'admin' | 'user';
  nom: string;
}

export async function getCurrentUserProfile(uid: string): Promise<CurrentUserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const d = snap.data() as any;
  return {
    actif: d.actif !== false,
    role: d.role === 'admin' ? 'admin' : 'user',
    nom: typeof d.nom === 'string' ? d.nom : '',
  };
}

export function watchCurrentUserProfile(
  uid: string,
  onData: (profile: CurrentUserProfile | null) => void,
  onError?: (e: unknown) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) { onData(null); return; }
      const d = snap.data() as any;
      onData({
        actif: d.actif !== false,
        role: d.role === 'admin' ? 'admin' : 'user',
        nom: typeof d.nom === 'string' ? d.nom : '',
      });
    },
    (e) => onError?.(e),
  );
}
