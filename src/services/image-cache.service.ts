const CACHE_NAME = 'radio-live-images-v1';

interface CacheEntry {
  src: string;
  refs: number;
}

const entries = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<string>>();
const pendingRemoval = new Set<string>();

const isRemote = (url: string) => /^https?:\/\//i.test(url);
const cacheAvailable = () => typeof caches !== 'undefined';

async function download(url: string): Promise<string> {
  if (!cacheAvailable()) return url;

  const cache = await caches.open(CACHE_NAME);
  let response = await cache.match(url);

  if (!response) {
    response = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!response.ok) return url;
    await cache.put(url, response.clone());
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

/**
 * Cache local des images (logos de radios, images de notifications).
 *
 * Les images sont stockées dans le Cache Storage du WebView, ce qui évite de
 * les re-télécharger à chaque ouverture de l'application. Le cache est
 * supprimé automatiquement quand l'admin supprime une radio (voir useRadio).
 */
export const imageCache = {
  /** Retourne une URL affichable (blob local) et compte une utilisation. */
  async acquire(url: string): Promise<string> {
    if (!url || !isRemote(url)) return url;

    const existing = entries.get(url);
    if (existing) {
      existing.refs += 1;
      pendingRemoval.delete(url);
      return existing.src;
    }

    let promise = inflight.get(url);
    if (!promise) {
      promise = download(url).finally(() => inflight.delete(url));
      inflight.set(url, promise);
    }

    let src: string;
    try {
      src = await promise;
    } catch {
      return url; // CORS indisponible : on laisse le navigateur charger l'image
    }

    if (src === url) return url; // pas de cache possible pour cette image

    const entry = entries.get(url);
    if (entry) {
      entry.refs += 1;
      return entry.src;
    }

    entries.set(url, { src, refs: 1 });
    return src;
  },

  /** Libère une utilisation ; le blob local est révoqué quand plus personne ne l'utilise. */
  release(url: string): void {
    const entry = entries.get(url);
    if (!entry) return;

    entry.refs -= 1;
    if (entry.refs > 0) return;

    entries.delete(url);
    URL.revokeObjectURL(entry.src);

    if (pendingRemoval.has(url)) {
      pendingRemoval.delete(url);
      void imageCache.removeFromCache(url);
    }
  },

  /** Supprime les images du cache local (appelé quand une radio disparaît). */
  async remove(urls: string[]): Promise<void> {
    const unique = [...new Set(urls)].filter((url) => url && isRemote(url));

    await Promise.all(
      unique.map(async (url) => {
        if (entries.has(url)) pendingRemoval.add(url);
        await imageCache.removeFromCache(url);
      }),
    );
  },

  async removeFromCache(url: string): Promise<void> {
    if (!cacheAvailable()) return;
    try {
      const cache = await caches.open(CACHE_NAME);
      await cache.delete(url);
    } catch {
      // Le cache est optionnel : une erreur ne doit pas casser l'application.
    }
  },

  /**
   * Ne garde que les images encore utilisées par les radios actuelles.
   * Couvre aussi les suppressions faites pendant que l'application était
   * fermée : au prochain démarrage, l'image orpheline est retirée du cache.
   */
  async prune(validUrls: Iterable<string>): Promise<void> {
    if (!cacheAvailable()) return;

    const valid = new Set(validUrls);
    try {
      const cache = await caches.open(CACHE_NAME);
      const requests = await cache.keys();
      await Promise.all(
        requests.map(async (request) => {
          if (valid.has(request.url)) return;
          if (entries.has(request.url)) pendingRemoval.add(request.url);
          await cache.delete(request);
        }),
      );
    } catch {
      // Nettoyage optionnel : on ne bloque jamais l'affichage.
    }
  },

  /** Vide tout le cache d'images (déconnexion / remise à zéro). */
  async clear(): Promise<void> {
    entries.forEach((entry) => URL.revokeObjectURL(entry.src));
    entries.clear();
    inflight.clear();
    pendingRemoval.clear();

    if (!cacheAvailable()) return;
    try {
      await caches.delete(CACHE_NAME);
    } catch {
      // Ignoré.
    }
  },
};
