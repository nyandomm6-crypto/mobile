export interface UserProfile {
  uid: string;
  nom: string;
  email: string;
  role: 'admin' | 'user';
  photoURL: string | null;
  actif: boolean;
  createdAt?: string;
  updatedAt?: string;
}
