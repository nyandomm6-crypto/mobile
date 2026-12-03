// Catalogue de flux audio directs repris de radio(url).md (sections 7.1 à 7.4).
// Il sert de source d'import « clé en main » pour l'administrateur, sans dépendre
// d'une API tierce. Les flux HTTP ne fonctionnent que sur l'application native
// (mixed content autorisé) ou en développement local ; les flux HTTPS partout.

import type { RadioInput } from '@/types/Radio';
import { FALLBACK_LOGO } from '@/services/radiobrowser.service';

export interface DirectStation {
  id: string;
  titre: string;
  streamUrl: string;
  pays: string;
  categorieId: string;
}

export const DIRECT_STATIONS: DirectStation[] = [
  // ── Madagascar ──────────────────────────────────────────────────────────
  { id: 'mg-vazo-gasy', titre: 'Radio Vazo Gasy', streamUrl: 'https://stream.radiovazogasy.com/stream?1.mp3', pays: 'Madagascar', categorieId: 'musique' },
  { id: 'mg-fiderana', titre: 'Fiderana Web Radio', streamUrl: 'https://a9.asurahosting.com/listen/fiderana/radio.mp3', pays: 'Madagascar', categorieId: 'religion' },
  { id: 'mg-rock', titre: 'Radio Rock Madagascar', streamUrl: 'https://tanjona.radioca.st/stream', pays: 'Madagascar', categorieId: 'musique' },
  { id: 'mg-top', titre: 'Top Radio Madagascar', streamUrl: 'https://listen.radioking.com/radio/309053/stream/356036', pays: 'Madagascar', categorieId: 'musique' },
  { id: 'mg-hifi', titre: 'Radio HIFI', streamUrl: 'https://listen.radioking.com/radio/52108/stream/89122', pays: 'Madagascar', categorieId: 'musique' },
  { id: 'mg-cevam', titre: 'Cevam Radio', streamUrl: 'https://listen.radioking.com/radio/331132/stream/379453', pays: 'Madagascar', categorieId: 'religion' },
  { id: 'mg-fahazavana', titre: 'Radio Fahazavana', streamUrl: 'https://listen.radioking.com/radio/3657/stream/11144', pays: 'Madagascar', categorieId: 'religion' },
  { id: 'mg-rna-zeno', titre: 'RNA Madagascar', streamUrl: 'https://stream.zeno.fm/p1zt1ahsks8uv', pays: 'Madagascar', categorieId: 'actualites' },
  { id: 'mg-tiako-be', titre: 'Tiako Be', streamUrl: 'https://tiakobe.ice.infomaniak.ch/tiakobe-64.aac', pays: 'Madagascar', categorieId: 'musique' },
  { id: 'mg-mre', titre: 'MRE Webradio', streamUrl: 'https://listen.radioking.com/radio/62953/stream/100504', pays: 'Madagascar', categorieId: 'musique' },
  { id: 'mg-alefa', titre: 'Alefa Musica Africa', streamUrl: 'https://listen.radioking.com/radio/20/stream/635', pays: 'Madagascar', categorieId: 'musique' },
  { id: 'mg-mbs', titre: 'MBS Radio', streamUrl: 'https://radio.malagasynews.com/mbsradio.mp3', pays: 'Madagascar', categorieId: 'actualites' },
  { id: 'mg-don-bosco', titre: 'Radio Don Bosco', streamUrl: 'http://onair15.xdevel.com:9248/;', pays: 'Madagascar', categorieId: 'religion' },
  { id: 'mg-rdj', titre: 'RDJ 96.6', streamUrl: 'http://rdj966.net:8000/rdj966.mp3', pays: 'Madagascar', categorieId: 'musique' },

  // ── France ──────────────────────────────────────────────────────────────
  { id: 'fr-europe1', titre: 'Europe 1', streamUrl: 'https://europe1.lmn.fm/europe1.mp3', pays: 'France', categorieId: 'actualites' },
  { id: 'fr-rmc', titre: 'RMC', streamUrl: 'https://audio.bfmtv.com/rmcradio_128.mp3', pays: 'France', categorieId: 'actualites' },
  { id: 'fr-rfm', titre: 'RFM', streamUrl: 'https://stream.rfm.fr/rfm-wr10.aac', pays: 'France', categorieId: 'musique' },
  { id: 'fr-inter', titre: 'France Inter', streamUrl: 'https://icecast.radiofrance.fr/franceinter-hifi.aac', pays: 'France', categorieId: 'actualites' },
  { id: 'fr-jazz-blues', titre: 'Jazz Radio Blues', streamUrl: 'http://jazzblues.ice.infomaniak.ch/jazzblues-high.mp3', pays: 'France', categorieId: 'musique' },
  { id: 'fr-jazz', titre: 'Jazz Radio', streamUrl: 'http://jazzradio.ice.infomaniak.ch/jazzradio-high.mp3', pays: 'France', categorieId: 'musique' },
  { id: 'fr-nova', titre: 'Radio Nova', streamUrl: 'http://novazz.ice.infomaniak.ch/novazz-128.mp3', pays: 'France', categorieId: 'musique' },
  { id: 'fr-classique', titre: 'Radio Classique', streamUrl: 'https://str0.creacast.com/classique1', pays: 'France', categorieId: 'culture' },
  { id: 'fr-sud', titre: 'Sud Radio', streamUrl: 'https://ice.creacast.com/sudradio', pays: 'France', categorieId: 'actualites' },
  { id: 'fr-ouifm', titre: 'OUI FM', streamUrl: 'https://ouifm.ice.infomaniak.ch/ouifm-high.mp3', pays: 'France', categorieId: 'musique' },
  { id: 'fr-rfi-afrique', titre: 'RFI Afrique', streamUrl: 'http://live02.rfi.fr/rfiafrique-64.mp3', pays: 'France', categorieId: 'actualites' },
  { id: 'fr-rfi-monde', titre: 'RFI Monde', streamUrl: 'http://live02.rfi.fr/rfimonde-64.mp3', pays: 'France', categorieId: 'actualites' },
  { id: 'fr-bfm', titre: 'BFM Radio', streamUrl: 'https://audio.bfmtv.com/bfmradio_128.mp3', pays: 'France', categorieId: 'actualites' },
  { id: 'fr-rtl2', titre: 'RTL2', streamUrl: 'http://streamer-02.rtl.fr/rtl2-1-44-128', pays: 'France', categorieId: 'musique' },
  { id: 'fr-europe2', titre: 'Europe 2', streamUrl: 'http://europe2.lmn.fm/europe2.mp3', pays: 'France', categorieId: 'musique' },
  { id: 'fr-culture', titre: 'France Culture', streamUrl: 'http://icecast.radiofrance.fr/franceculture-hifi.aac', pays: 'France', categorieId: 'culture' },
  { id: 'fr-fip', titre: 'FIP', streamUrl: 'http://icecast.radiofrance.fr/fip-hifi.aac', pays: 'France', categorieId: 'musique' },
  { id: 'fr-musique', titre: 'France Musique', streamUrl: 'http://icecast.radiofrance.fr/francemusique-hifi.aac', pays: 'France', categorieId: 'culture' },
  { id: 'fr-rtl', titre: 'RTL', streamUrl: 'http://streaming.radio.rtl.fr/rtl-1-44-128', pays: 'France', categorieId: 'actualites' },
  { id: 'fr-skyrock', titre: 'Skyrock', streamUrl: 'http://icecast.skyrock.net/s/natio_mp3_128k', pays: 'France', categorieId: 'musique' },

  // ── Royaume-Uni ─────────────────────────────────────────────────────────
  { id: 'uk-heart80s', titre: 'Heart 80s', streamUrl: 'https://media-ssl.musicradio.com/Heart80sMP3', pays: 'Royaume-Uni', categorieId: 'musique' },
  { id: 'uk-bbc-world', titre: 'BBC World Service', streamUrl: 'https://stream.live.vc.bbcmedia.co.uk/bbc_world_service', pays: 'Royaume-Uni', categorieId: 'actualites' },
  { id: 'uk-capital', titre: 'Capital UK', streamUrl: 'https://media-ssl.musicradio.com/CapitalUK', pays: 'Royaume-Uni', categorieId: 'musique' },
  { id: 'uk-talksport', titre: 'talkSPORT', streamUrl: 'https://radio.talksport.com/stream', pays: 'Royaume-Uni', categorieId: 'sport' },
  { id: 'uk-smooth-chill', titre: 'Smooth Chill', streamUrl: 'https://media-ssl.musicradio.com/ChillMP3', pays: 'Royaume-Uni', categorieId: 'musique' },
  { id: 'uk-heart90s', titre: 'Heart 90s', streamUrl: 'https://media-ssl.musicradio.com/Heart90sMP3', pays: 'Royaume-Uni', categorieId: 'musique' },
  { id: 'uk-heart-dance', titre: 'Heart Dance', streamUrl: 'https://media-ssl.musicradio.com/HeartDanceMP3', pays: 'Royaume-Uni', categorieId: 'musique' },
  { id: 'uk-gold', titre: 'Gold', streamUrl: 'https://media-ssl.musicradio.com/GoldMP3', pays: 'Royaume-Uni', categorieId: 'musique' },
  { id: 'uk-nts1', titre: 'NTS Radio 1', streamUrl: 'http://stream-relay-geo.ntslive.net/stream', pays: 'Royaume-Uni', categorieId: 'musique' },
  { id: 'uk-bass', titre: 'UK Bass Radio', streamUrl: 'https://www.ukbassradio.com/stream', pays: 'Royaume-Uni', categorieId: 'musique' },
  { id: 'uk-virgin', titre: 'Virgin Radio UK', streamUrl: 'https://virgin.live.stream.broadcasting.news/stream', pays: 'Royaume-Uni', categorieId: 'musique' },
  { id: 'uk-jazz-london', titre: 'Jazz London Radio', streamUrl: 'http://radio.canstream.co.uk:8075/live.mp3', pays: 'Royaume-Uni', categorieId: 'musique' },
  { id: 'uk-house-nation', titre: 'House Nation UK', streamUrl: 'https://streaming.radio.co/s06bd9d805/listen', pays: 'Royaume-Uni', categorieId: 'musique' },
  { id: 'uk-jfsr', titre: 'JFSR — Jazz Funk Soul Radio', streamUrl: 'https://s2.radio.co/s22ae5a8a6/listen', pays: 'Royaume-Uni', categorieId: 'musique' },
  { id: 'uk-capital-xtra', titre: 'Capital XTRA', streamUrl: 'https://media-the.musicradio.com/CapitalXTRALondonMP3', pays: 'Royaume-Uni', categorieId: 'musique' },

  // ── États-Unis ──────────────────────────────────────────────────────────
  { id: 'us-classic-vinyl', titre: 'Classic Vinyl HD', streamUrl: 'https://icecast.walmradio.com:8443/classic', pays: 'États-Unis', categorieId: 'musique' },
  { id: 'us-kpop', titre: 'Only Hits K-Pop', streamUrl: 'https://kpop.onlyhit.us/play', pays: 'États-Unis', categorieId: 'musique' },
  { id: 'us-walm2', titre: 'WALM 2 HD', streamUrl: 'https://icecast.walmradio.com:8443/walm2', pays: 'États-Unis', categorieId: 'musique' },
  { id: 'us-soma-groove', titre: 'SomaFM Groove Salad', streamUrl: 'https://ice4.somafm.com/groovesalad-128-mp3', pays: 'États-Unis', categorieId: 'musique' },
  { id: 'us-soma-secret', titre: 'SomaFM Secret Agent', streamUrl: 'https://ice4.somafm.com/secretagent-128-mp3', pays: 'États-Unis', categorieId: 'musique' },
  { id: 'us-soma-indiepop', titre: 'SomaFM Indie Pop Rocks!', streamUrl: 'https://ice2.somafm.com/indiepop-128-aac', pays: 'États-Unis', categorieId: 'musique' },
  { id: 'us-msnbc', titre: 'MSNBC Radio', streamUrl: 'https://tunein.cdnstream1.com/3511_96.mp3', pays: 'États-Unis', categorieId: 'actualites' },
  { id: 'us-frisky', titre: 'Frisky Radio', streamUrl: 'http://stream2.friskyradio.com/frisky_mp3_hi', pays: 'États-Unis', categorieId: 'musique' },
  { id: 'us-funk-planet', titre: 'Funk the Planet', streamUrl: 'https://streaming.live365.com/a01484', pays: 'États-Unis', categorieId: 'musique' },
  { id: 'us-soma-space', titre: 'SomaFM Space Station Soma', streamUrl: 'https://ice4.somafm.com/spacestation-128-aac', pays: 'États-Unis', categorieId: 'musique' },
  { id: 'us-soma-u80s', titre: 'SomaFM Underground 80s', streamUrl: 'https://ice2.somafm.com/u80s-128-mp3', pays: 'États-Unis', categorieId: 'musique' },
  { id: 'us-paradise-rock', titre: 'Radio Paradise Rock Mix', streamUrl: 'https://stream.radioparadise.com/rock-flac', pays: 'États-Unis', categorieId: 'musique' },
  { id: 'us-bassdrive', titre: 'Bassdrive', streamUrl: 'http://bassdrive.radioca.st:8702/', pays: 'États-Unis', categorieId: 'musique' },
  { id: 'us-voa', titre: 'Voice of America', streamUrl: 'https://stream.zeno.fm/u87dfeeyk2zuv', pays: 'États-Unis', categorieId: 'actualites' },
  { id: 'us-ambient', titre: 'Ambient Sleeping Pill', streamUrl: 'http://radio.stereoscenic.com/asp-h', pays: 'États-Unis', categorieId: 'musique' },
];

export function isSecureStream(url: string): boolean {
  return /^https:\/\//i.test(url);
}

export function directToRadioInput(station: DirectStation): RadioInput {
  return {
    titre: station.titre,
    description: `Flux direct · ${station.pays}`,
    imageUrl: FALLBACK_LOGO,
    imagePath: '',
    streamUrl: station.streamUrl,
    categorieId: station.categorieId,
    pays: station.pays,
    actif: true,
  };
}
