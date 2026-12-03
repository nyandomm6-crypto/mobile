import { storeToRefs } from 'pinia';
import { usePlayerStore } from '@/stores/player.store';

export function usePlayer() {
  const store = usePlayerStore();
  const { current, status, error, isPlaying } = storeToRefs(store);
  return { current, status, error, isPlaying, play: store.play, toggle: store.toggle, stop: store.stop, pause: store.pause };
}
