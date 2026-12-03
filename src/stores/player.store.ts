import { defineStore } from 'pinia';
import Hls from 'hls.js';
import { radioService } from '@/services/radio.service';
import type { Radio } from '@/types/Radio';

type Status = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

// Éléments non réactifs (hors state Pinia)
let audio: HTMLAudioElement | null = null;
let hls: Hls | null = null;

export const usePlayerStore = defineStore('player', {
  state: () => ({
    current: null as Radio | null,
    status: 'idle' as Status,
    error: '',
    volume: 1,
    queue: [] as Radio[],
    queueLoaded: false,
  }),
  getters: {
    isPlaying: (s) => s.status === 'playing' || s.status === 'loading',
  },
  actions: {
    teardown() {
      if (hls) {
        hls.destroy();
        hls = null;
      }
      if (audio) {
        const old = audio;
        audio = null; // les événements de l'ancien élément seront ignorés
        old.pause();
        old.removeAttribute('src');
        old.load();
      }
    },

    /** Lance une radio et arrête automatiquement la précédente. */
    async play(radio: Radio) {
      this.teardown();
      this.current = radio;
      this.status = 'loading';
      this.error = '';

      const el = new Audio();
      el.preload = 'none';
      el.volume = this.volume;
      audio = el;
      const live = () => audio === el;

      el.addEventListener('playing', () => live() && (this.status = 'playing'));
      el.addEventListener('waiting', () => live() && (this.status = 'loading'));
      el.addEventListener('pause', () => live() && this.status !== 'error' && (this.status = 'paused'));
      el.addEventListener('error', () => live() && this.fail('Impossible de lire ce flux. Vérifiez l’URL ou votre connexion.'));
      el.addEventListener('ended', () => live() && (this.status = 'idle'));

      this.setMediaSession(radio);

      try {
        if (/\.m3u8(\?|$)/i.test(radio.streamUrl) && Hls.isSupported()) {
          hls = new Hls();
          hls.on(Hls.Events.ERROR, (_e, data) => {
            if (data.fatal && live()) this.fail('Flux HLS indisponible.');
          });
          hls.loadSource(radio.streamUrl);
          hls.attachMedia(el);
        } else {
          el.src = radio.streamUrl;
        }
        await el.play();
      } catch (e) {
        if (live()) this.fail('Lecture impossible : ' + ((e as Error).message || 'erreur inconnue'));
      }
    },

    pause() {
      audio?.pause();
    },

    setVolume(value: number) {
      this.volume = Math.min(1, Math.max(0, value));
      if (audio) audio.volume = this.volume;
    },

    async previous() {
      await this.navigate(-1);
    },

    async next() {
      await this.navigate(1);
    },

    async navigate(direction: -1 | 1) {
      if (!this.current) return;
      this.error = '';

      try {
        let index = this.queue.findIndex((radio) => radio.id === this.current?.id);
        if (!this.queueLoaded || index < 0) {
          this.queue = await radioService.listActive();
          this.queueLoaded = true;
          index = this.queue.findIndex((radio) => radio.id === this.current?.id);
        }

        if (index < 0) {
          this.error = 'Cette radio ne figure pas parmi les radios actives.';
          return;
        }
        if (this.queue.length < 2) {
          this.error = 'Aucune autre radio active à écouter.';
          return;
        }

        const nextIndex = (index + direction + this.queue.length) % this.queue.length;
        await this.play(this.queue[nextIndex]);
      } catch (e) {
        this.error = e instanceof Error ? e.message : 'Impossible de changer de radio.';
      }
    },

    /** Pour un flux en direct, la reprise recharge le flux (pas de retard accumulé). */
    async toggle() {
      if (this.isPlaying) this.pause();
      else if (this.current) await this.play(this.current);
    },

    stop() {
      this.teardown();
      this.current = null;
      this.status = 'idle';
      this.error = '';
      this.queue = [];
      this.queueLoaded = false;
    },

    fail(message: string) {
      this.status = 'error';
      this.error = message;
    },

    setMediaSession(radio: Radio) {
      if (!('mediaSession' in navigator)) return;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: radio.titre,
        artist: 'Radio Live',
        artwork: radio.imageUrl ? [{ src: radio.imageUrl }] : [],
      });
      navigator.mediaSession.setActionHandler('play', () => void this.toggle());
      navigator.mediaSession.setActionHandler('pause', () => this.pause());
    },
  },
});
