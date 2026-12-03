import {
  getDoc,
  getDocFromCache,
  getDocs,
  getDocsFromCache,
  type DocumentReference,
  type DocumentSnapshot,
  type Query,
  type QuerySnapshot,
} from 'firebase/firestore';

/**
 * Lecture « cache d'abord » : si les données sont déjà dans le cache local,
 * on ne contacte pas le serveur .
 * Sinon on télécharge une seule fois, puis le cache persistant prend le relais.
 */
export async function getDocsCacheFirst<T>(q: Query<T>): Promise<QuerySnapshot<T>> {
  try {
    const cached = await getDocsFromCache(q);
    if (!cached.empty) return cached;
  } catch {
    // Cache indisponible : on passe par le réseau.
  }
  return getDocs(q);
}

/** Même principe pour un document unique (détail d'une radio, etc.). */
export async function getDocCacheFirst<T>(ref: DocumentReference<T>): Promise<DocumentSnapshot<T>> {
  try {
    const cached = await getDocFromCache(ref);
    if (cached.exists()) return cached;
  } catch {
    // Cache indisponible : on passe par le réseau.
  }
  return getDoc(ref);
}
