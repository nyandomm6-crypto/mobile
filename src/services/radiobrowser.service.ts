// Service Radio Browser — API publique, sans clé.
// Documentation : https://docs.radio-browser.info/
//
// Ce service expose TOUS les points d'entrée listés dans radio(url).md :
// stations, recherche, top clics/votes, pays, langues, tags, codecs, stats,
// recherche par uuid / nom / pays / langue / tag, et playlist M3U.
//
// Les miroirs sont essayés l'un après l'autre : l'API est communautaire et
// un serveur peut être momentanément indisponible.

import type { RadioInput } from '@/types/Radio';

const MIRRORS = [
  'https://de1.api.radio-browser.info',
  'https://all.api.radio-browser.info',
];

const TIMEOUT_MS = 12_000;
const FALLBACK_IMAGE = '/logo-fallback.svg';

export interface RbStation {
  stationuuid: string;
  name: string;
  url: string;
  url_resolved: string;
  homepage: string;
  favicon: string;
  tags: string;
  country: string;
  countrycode: string;
  language: string;
  codec: string;
  bitrate: number;
  votes: number;
  clickcount: number;
  lastcheckok: number;
  hls: number;
}

export interface RbFacet {
  name: string;
  stationcount: number;
}

export interface RbStats {
  supported_version: number;
  software_version: string;
  status: string;
  stations: number;
  stations_broken: number;
  tags: number;
  clicks_last_hour: number;
  clicks_last_day: number;
  languages: number;
  countries: number;
}

export interface RbSearchParams {
  name?: string;
  country?: string;
  tag?: string;
  language?: string;
  limit?: number;
}

/** Genres proposés dans l'interface d'import (section « radios par genre »). */
export const GENRES = [
  'pop', 'rock', 'jazz', 'blues', 'classical', 'country', 'reggae',
  'hip-hop', 'rap', 'electronic', 'dance', 'techno', 'house', 'disco',
  'soul', 'rnb', 'gospel', 'christian', 'african', 'world', 'folk',
  'metal', 'ambient', 'instrumental', 'news',
] as const;

/** Pays mis en avant dans l'interface (section « radios par pays »). */
export const COUNTRIES = [
  'Madagascar', 'France', 'United States', 'United Kingdom', 'Germany',
  'Italy', 'Spain', 'Canada', 'Australia', 'Brazil', 'Japan', 'India',
  'South Africa', 'Nigeria', 'Kenya', 'Senegal', 'Mauritius', 'Belgium',
  'Switzerland', 'Netherlands', 'Portugal', 'Mexico', 'Argentina', 'Ghana',
  'Ivory Coast',
] as const;

type Query = Record<string, string | number | boolean | undefined>;

function buildUrl(base: string, path: string, params?: Query): string {
  const url = new URL(path, base);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

async function request<T>(path: string, params?: Query): Promise<T> {
  let lastError: unknown;
  for (const base of MIRRORS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(buildUrl(base, path, params), {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as T;
    } catch (e) {
      lastError = e;
    } finally {
      clearTimeout(timer);
    }
  }
  const detail = lastError instanceof Error ? lastError.message : 'erreur réseau';
  throw new Error(`Service Radio Browser indisponible (${detail}). Réessayez plus tard.`);
}

async function requestText(path: string, params?: Query): Promise<string> {
  let lastError: unknown;
  for (const base of MIRRORS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(buildUrl(base, path, params), { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (e) {
      lastError = e;
    } finally {
      clearTimeout(timer);
    }
  }
  const detail = lastError instanceof Error ? lastError.message : 'erreur réseau';
  throw new Error(`Service Radio Browser indisponible (${detail}).`);
}

const clampLimit = (value: number | undefined, fallback = 50) =>
  Math.min(200, Math.max(1, Math.floor(value ?? fallback)));

export const radioBrowser = {
  /** /json/stations */
  list(limit = 100): Promise<RbStation[]> {
    return request<RbStation[]>('/json/stations', { limit: clampLimit(limit, 100), hidebroken: true });
  },

  /** /json/stations/search */
  search(params: RbSearchParams): Promise<RbStation[]> {
    return request<RbStation[]>('/json/stations/search', {
      name: params.name,
      country: params.country,
      tag: params.tag,
      language: params.language,
      limit: clampLimit(params.limit),
      hidebroken: true,
      order: 'clickcount',
      reverse: true,
    });
  },

  /** /json/stations/topclick */
  topClick(limit = 50): Promise<RbStation[]> {
    return request<RbStation[]>('/json/stations/topclick', { limit: clampLimit(limit), hidebroken: true });
  },

  /** /json/stations/topvote */
  topVote(limit = 50): Promise<RbStation[]> {
    return request<RbStation[]>('/json/stations/topvote', { limit: clampLimit(limit), hidebroken: true });
  },

  /** /json/countries */
  countries(): Promise<RbFacet[]> {
    return request<RbFacet[]>('/json/countries');
  },

  /** /json/languages */
  languages(): Promise<RbFacet[]> {
    return request<RbFacet[]>('/json/languages');
  },

  /** /json/tags */
  tags(): Promise<RbFacet[]> {
    return request<RbFacet[]>('/json/tags');
  },

  /** /json/codecs */
  codecs(): Promise<RbFacet[]> {
    return request<RbFacet[]>('/json/codecs');
  },

  /** /json/stats */
  stats(): Promise<RbStats> {
    return request<RbStats>('/json/stats');
  },

  /** /json/stations/byuuid/{uuid} */
  byUuid(uuid: string): Promise<RbStation[]> {
    return request<RbStation[]>(`/json/stations/byuuid/${encodeURIComponent(uuid)}`);
  },

  /** /json/stations/byname/{name} */
  byName(name: string, limit = 50): Promise<RbStation[]> {
    return request<RbStation[]>(`/json/stations/byname/${encodeURIComponent(name)}`, {
      limit: clampLimit(limit),
      hidebroken: true,
    });
  },

  /** /json/stations/bycountry/{country} */
  byCountry(country: string, limit = 50): Promise<RbStation[]> {
    return request<RbStation[]>(`/json/stations/bycountry/${encodeURIComponent(country)}`, {
      limit: clampLimit(limit),
      hidebroken: true,
    });
  },

  /** /json/stations/bylanguage/{language} */
  byLanguage(language: string, limit = 50): Promise<RbStation[]> {
    return request<RbStation[]>(`/json/stations/bylanguage/${encodeURIComponent(language)}`, {
      limit: clampLimit(limit),
      hidebroken: true,
    });
  },

  /** /json/stations/bytag/{tag} */
  byTag(tag: string, limit = 50): Promise<RbStation[]> {
    return request<RbStation[]>(`/json/stations/bytag/${encodeURIComponent(tag)}`, {
      limit: clampLimit(limit),
      hidebroken: true,
    });
  },

  /** /m3u/stations/bycountry/{country} — playlist M3U prête à l'emploi. */
  m3uByCountry(country: string): Promise<string> {
    return requestText(`/m3u/stations/bycountry/${encodeURIComponent(country)}`);
  },
};

/** Un flux doit être http(s) et ne pas être marqué cassé. */
export function isPlayable(station: RbStation): boolean {
  const stream = (station.url_resolved || station.url || '').trim();
  return /^https?:\/\//i.test(stream) && station.lastcheckok !== 0;
}

function toHttps(url: string): string {
  const value = (url ?? '').trim();
  if (!value) return '';
  if (value.startsWith('//')) return `https:${value}`;
  if (value.startsWith('http://')) return `https://${value.slice(7)}`;
  return /^https:\/\//i.test(value) ? value : '';
}

/** Image la plus fiable possible : favicon https, sinon logo local. */
export function stationImage(station: RbStation): string {
  return toHttps(station.favicon) || FALLBACK_IMAGE;
}

export const FALLBACK_LOGO = FALLBACK_IMAGE;

const CATEGORY_RULES: Array<[RegExp, string]> = [
  [/news|actualit|info|talk/i, 'actualites'],
  [/sport/i, 'sport'],
  [/relig|gospel|christian|church|islam|jewish/i, 'religion'],
  [/educat|school|univers|science|culture|history/i, 'education'],
  [/classic|jazz|folk|world|blues|soul|reggae/i, 'culture'],
  [/comedy|humor|divert|entertainment|movie/i, 'divertissement'],
];

/**
 * Déduit une catégorie à partir des tags, en restant sur une catégorie
 * réellement existante dans l'application.
 */
export function categoryForTags(tags: string, availableIds: string[]): string {
  const haystack = tags ?? '';
  const known = new Set(availableIds);
  for (const [pattern, id] of CATEGORY_RULES) {
    if (pattern.test(haystack) && known.has(id)) return id;
  }
  if (known.has('musique')) return 'musique';
  return availableIds[0] ?? 'musique';
}

function cleanDescription(station: RbStation): string {
  const tags = (station.tags ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 4)
    .join(', ');
  const quality = [station.codec, station.bitrate ? `${station.bitrate} kbps` : '']
    .filter(Boolean)
    .join(' ');
  return [tags, quality].filter(Boolean).join(' · ').slice(0, 500);
}

/** Convertit une station Radio Browser en radio importable dans Firestore. */
export function toRadioInput(station: RbStation, categorieId: string): RadioInput {
  const streamUrl = (station.url_resolved || station.url || '').trim();
  return {
    titre: (station.name || 'Radio').trim().slice(0, 100),
    description: cleanDescription(station),
    imageUrl: stationImage(station),
    imagePath: '',
    streamUrl,
    categorieId,
    pays: (station.country || 'Inconnu').trim().slice(0, 80),
    actif: true,
  };
}

/** Clé de déduplication : le flux, normalisé. */
export function streamKey(url: string): string {
  return (url ?? '').trim().toLowerCase().replace(/\/+$/, '');
}
