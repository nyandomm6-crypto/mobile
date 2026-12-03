import {
  collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, writeBatch, addDoc,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { useAuthStore } from '@/stores/auth.store';
import type { Categorie, Radio, RadioInput } from '@/types/Radio';

const toIso = (v: any) => (v?.toDate ? v.toDate().toISOString() : v);

export function toRadio(id: string, d: Record<string, any>): Radio {
  return { ...d, id, createdAt: toIso(d.createdAt), updatedAt: toIso(d.updatedAt) } as Radio;
}

/** Appelle l'Edge Function Supabase (vérifie le token Firebase + le rôle admin, puis écrit dans Storage). */
async function storageCall(body: object): Promise<any> {
  const url = import.meta.env.VITE_STORAGE_FUNCTION_URL;
  const token = await auth.currentUser?.getIdToken();
  if (!url) throw new Error('VITE_STORAGE_FUNCTION_URL n’est pas configurée.');
  if (!token) throw new Error('Vous devez être connecté.');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? 'Échec de l’opération sur le stockage.');
  return json;
}

const DEFAULT_CATEGORIES = [
  ['musique', 'Musique'], ['actualites', 'Actualités'], ['sport', 'Sport'], ['culture', 'Culture'],
  ['religion', 'Religion'], ['education', 'Éducation'], ['divertissement', 'Divertissement'],
];

export const radioService = {
  async list(): Promise<Radio[]> {
    const isAdmin = useAuthStore().isAdmin;
    // Les règles Firestore exigent le filtre actif == true pour un utilisateur normal
    const q = isAdmin ? collection(db, 'radios') : query(collection(db, 'radios'), where('actif', '==', true));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => toRadio(d.id, d.data()))
      .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
  },

  async listActive(): Promise<Radio[]> {
    return (await this.list()).filter((radio) => radio.actif === true);
  },

  async get(id: string): Promise<Radio> {
    const isAdmin = useAuthStore().isAdmin;
    const snap = await getDoc(doc(db, 'radios', id)).catch(() => null);
    if (!snap || !snap.exists() || (!isAdmin && snap.data().actif !== true)) throw new Error('Radio introuvable.');
    return toRadio(snap.id, snap.data());
  },

  async create(input: RadioInput, options: { notify?: boolean } = {}): Promise<Radio> {
    const ref = doc(collection(db, 'radios'));
    const data = {
      ...input, description: input.description ?? '', id: ref.id,
      createdBy: auth.currentUser!.uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    };
    await setDoc(ref, data);
    // Historique de notifications dans l'application (le push se fait depuis la console Firebase, voir README)
    // `notify: false` évite de générer une notification par radio lors d'un import groupé.
    if (input.actif && options.notify !== false) {
      await addDoc(collection(db, 'notifications'), {
        titre: 'Nouvelle radio disponible !',
        message: `Découvrez ${input.titre}. Écoutez-la dès maintenant sur Radio Live.`,
        radioId: ref.id, imageUrl: input.imageUrl, createdAt: serverTimestamp(), actif: true,
      }).catch((e) => console.warn('notification non créée', e));
    }
    return toRadio(ref.id, { ...data, createdAt: undefined, updatedAt: undefined });
  },

  async update(id: string, input: Partial<RadioInput>): Promise<Radio> {
    const ref = doc(db, 'radios', id);
    const before = await getDoc(ref);
    if (!before.exists()) throw new Error('Radio introuvable.');
    await updateDoc(ref, { ...input, updatedAt: serverTimestamp() });
    const oldPath = before.data().imagePath as string | undefined;
    if (input.imagePath && oldPath && oldPath !== input.imagePath) {
      storageCall({ action: 'delete', path: oldPath }).catch((e) => console.warn('ancienne image non supprimée', e));
    }
    return this.get(id);
  },

  async remove(id: string): Promise<void> {
    const ref = doc(db, 'radios', id);
    const snap = await getDoc(ref);
    const imagePath = snap.data()?.imagePath as string | undefined;
    await deleteDoc(ref);
    if (imagePath) storageCall({ action: 'delete', path: imagePath }).catch((e) => console.warn('image non supprimée', e));
    // Les favoris orphelins sont ignorés à l'affichage (voir favoris.service).
  },

  async categories(): Promise<Categorie[]> {
    const snap = await getDocs(collection(db, 'categories'));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as { nom: string; description?: string; actif?: boolean }) }))
      .filter((c) => c.actif !== false)
      .sort((a, b) => a.nom.localeCompare(b.nom));
  },

  /** Admin : crée les catégories par défaut (idempotent). */
  async seedCategories(): Promise<void> {
    const batch = writeBatch(db);
    DEFAULT_CATEGORIES.forEach(([id, nom]) =>
      batch.set(doc(db, 'categories', id), { nom, description: '', actif: true, createdAt: serverTimestamp() }, { merge: true }),
    );
    await batch.commit();
  },

  async uploadLogo(file: File): Promise<{ imageUrl: string; imagePath: string }> {
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
      reader.onerror = () => reject(new Error('Lecture du fichier impossible.'));
      reader.readAsDataURL(file);
    });
    return storageCall({ action: 'upload', mimeType: file.type, data });
  },
};
