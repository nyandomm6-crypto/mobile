import { defineStore } from 'pinia';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/services/firebase';
import * as authService from '@/services/auth.service';

interface SimpleUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

let resolveReady: () => void;
const readyPromise = new Promise<void>((r) => (resolveReady = r));

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: null as SimpleUser | null, isAdmin: false }),
  actions: {
    init() {
      onAuthStateChanged(auth, async (u) => {
        if (u) {
          this.user = { uid: u.uid, email: u.email, displayName: u.displayName };
          // forceRefresh : récupère un éventuel nouveau rôle admin
          this.isAdmin = await authService.isAdmin(u, true).catch(() => false);
        } else {
          this.user = null;
          this.isAdmin = false;
        }
        resolveReady();
      });
    },
    whenReady() {
      return readyPromise;
    },
    async login(email: string, password: string) {
      const u = await authService.login(email, password);
      this.user = { uid: u.uid, email: u.email, displayName: u.displayName };
      this.isAdmin = await authService.isAdmin(u, true);
    },
    async register(nom: string, email: string, password: string) {
      const u = await authService.register(nom, email, password);
      this.user = { uid: u.uid, email: u.email, displayName: nom };
      this.isAdmin = false;
    },
    async logout() {
      await authService.logout();
      this.user = null;
      this.isAdmin = false;
    },
    setDisplayName(nom: string) {
      if (this.user) this.user.displayName = nom;
    },
  },
});
