// Clients des API « fournisseurs » listées dans radio(url).md (section 2 & 3).
//
// Toutes ces API ne sont pas librement accessibles :
// - Radio.co, AzuraCast, Radiojar : API publiques d'une station donnée
//   (il faut l'identifiant / le domaine de la station) ;
// - TuneIn : API OPML accessible mais soumise à des conditions d'utilisation ;
// - Radioplayer, Radioo : accès partenaire / commercial, clé ou contrat requis.
//
// Les fonctions ci-dessous restent volontairement génériques : elles prennent
// l'identifiant ou le domaine en paramètre, et renvoient une erreur explicite
// si l'accès n'est pas configuré.

const TIMEOUT_MS = 12_000;

async function getJson<T>(url: string, headers: Record<string, string> = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json', ...headers } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch (e) {
    const detail = e instanceof Error ? e.message : 'erreur réseau';
    throw new Error(`API indisponible (${detail}).`);
  } finally {
    clearTimeout(timer);
  }
}

function azuraBase(domain: string): string {
  const value = domain.trim().replace(/\/+$/, '');
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

export interface NowPlaying {
  titre?: string;
  artiste?: string;
  pochette?: string;
  [key: string]: unknown;
}

/** Radio.co — https://www.radio.co/api */
export const radioCo = {
  station: (stationId: string) => getJson(`https://public.radio.co/api/v2/${encodeURIComponent(stationId)}`),
  currentTrack: (stationId: string) =>
    getJson(`https://public.radio.co/api/v2/${encodeURIComponent(stationId)}/track/current`),
  status: (stationId: string) => getJson(`https://public.radio.co/stations/${encodeURIComponent(stationId)}/status`),
};

/** AzuraCast — https://www.azuracast.com/docs/developers/apis/ */
export const azuraCast = {
  nowPlaying: (domain: string, apiKey?: string) =>
    getJson(`${azuraBase(domain)}/api/nowplaying`, apiKey ? { 'X-API-Key': apiKey } : {}),
  stations: (domain: string, apiKey?: string) =>
    getJson(`${azuraBase(domain)}/api/stations`, apiKey ? { 'X-API-Key': apiKey } : {}),
  station: (domain: string, stationId: string | number, apiKey?: string) =>
    getJson(`${azuraBase(domain)}/api/station/${stationId}`, apiKey ? { 'X-API-Key': apiKey } : {}),
  history: (domain: string, stationId: string | number, apiKey?: string) =>
    getJson(`${azuraBase(domain)}/api/station/${stationId}/history`, apiKey ? { 'X-API-Key': apiKey } : {}),
  status: (domain: string, stationId: string | number, apiKey?: string) =>
    getJson(`${azuraBase(domain)}/api/station/${stationId}/status`, apiKey ? { 'X-API-Key': apiKey } : {}),
};

/** Radiojar — https://www.radiojar.com/widgets-and-api */
export const radioJar = {
  nowPlaying: (stationId: string) =>
    getJson(`https://www.radiojar.com/api/stations/${encodeURIComponent(stationId)}/now_playing/`),
};

/** TuneIn — https://opml.radiotime.com/ (conditions d'utilisation TuneIn). */
export const tuneIn = {
  search: (query: string) =>
    getJson(
      `https://opml.radiotime.com/Search.ashx?query=${encodeURIComponent(query)}&render=json&formats=mp3,aac`,
    ),
};

export interface PartnerApi {
  nom: string;
  base: string;
  acces: string;
}

/**
 * API non utilisables sans contrat/clé : elles sont référencées ici pour la
 * documentation du projet plutôt qu'appelées avec des identifiants factices.
 */
export const PARTNER_APIS: PartnerApi[] = [
  { nom: 'Radioplayer', base: 'https://api.radioplayer.org/v2/stations', acces: 'Clé API / partenariat requis' },
  { nom: 'Radioo', base: 'https://www.radioo.app/api.php', acces: 'Accès commercial' },
  { nom: 'TuneIn (broadcasters)', base: 'https://tunein.com/broadcasters/api/', acces: 'Compte diffuseur / conditions TuneIn' },
];
