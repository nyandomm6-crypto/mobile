export interface AppNotification {
  id: string;
  titre: string;
  message: string;
  radioId?: string;
  imageUrl?: string;
  createdAt?: string;
  read: boolean;
}
