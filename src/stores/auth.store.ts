import { defineStore } from 'pinia';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/services/firebase';
import * as authService from '@/services/auth.service';
import { getCurrentUserProfile, watchCurrentUserProfile } from '@/services/user-profile.service';

interface SimpleUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

let resolveReady: () => void;
let readyPromise = new Promise<void>((r) => (resolveReady = r));
let profileUnsub: (() => void) | null = null;
let handlingDisabled = false;

async function readIsAdmin(u: User): Promise<boolean> {
  try {
    return (await getDoc(doc(db, 'admins', u.uid))).exists();
  } catch {
    return false;
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as SimpleUser | null,
    isAdmin: false,
    disabled: false,
  }),
  actions: {
    init() {
      onAuthStateChanged(auth, async (u) => {
        profileUnsub?.();
        profileUnsub = null;
        handlingDisabled = false;

        if (!u) {
          this.user = null;
          this.isAdmin = false;
          this.disabled = false;
          resolveReady();
          readyPromise = new Promise<void>((r) => (resolveReady = r));
          return;
        }

        const profile = await getCurrentUserProfile(u.uid).catch(() => null);
        if (profile && profile.actif === false) {
          this.disabled = true;
          this.user = null;
          this.isAdmin = false;
          await signOut(auth).catch(() => undefined);
          resolveReady();
          return;
        }

        this.user = { uid: u.uid, email: u.email, displayName: profile?.nom || u.displayName };
        this.isAdmin = await readIsAdmin(u);
        this.disabled = false;
        resolveReady();

        profileUnsub = watchCurrentUserProfile(u.uid, async (p) => {
          if (handlingDisabled) return;
          if (p && p.actif === false) {
            handlingDisabled = true;
            this.disabled = true;
            this.user = null;
            this.isAdmin = false;
            await signOut(auth).catch(() => undefined);
            return;
          }
          if (p?.nom && this.user) this.user.displayName = p.nom;
          this.isAdmin = await readIsAdmin(u);
        });
      });
    },
    whenReady() {
      return readyPromise;
    },
    async login(email: string, password: string) {
      this.disabled = false;
      const u = await authService.login(email, password);
      const profile = await getCurrentUserProfile(u.uid).catch(() => null);
      if (profile && profile.actif === false) {
        await signOut(auth).catch(() => undefined);
        this.user = null;
        this.isAdmin = false;
        this.disabled = true;
        throw new Error('Votre compte a été désactivé. Contactez un administrateur.');
      }
      this.user = { uid: u.uid, email: u.email, displayName: profile?.nom || u.displayName };
      this.isAdmin = await readIsAdmin(u);
    },
    async register(nom: string, email: string, password: string) {
      this.disabled = false;
      const u = await authService.register(nom, email, password);
      this.user = { uid: u.uid, email: u.email, displayName: nom };
      this.isAdmin = false;
    },
    async logout() {
      profileUnsub?.();
      profileUnsub = null;
      await authService.logout();
      this.user = null;
      this.isAdmin = false;
      this.disabled = false;
    },
    setDisplayName(nom: string) {
      if (this.user) this.user.displayName = nom;
    },
  },
});
