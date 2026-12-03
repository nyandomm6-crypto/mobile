export interface Radio {
  id: string;
  titre: string;
  description?: string;
  imageUrl: string;
  imagePath: string;
  streamUrl: string;
  categorieId: string;
  pays: string;
  actif: boolean;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Categorie {
  id: string;
  nom: string;
  description?: string;
}

export type RadioInput = Pick<
  Radio,
  'titre' | 'description' | 'imageUrl' | 'imagePath' | 'streamUrl' | 'categorieId' | 'pays' | 'actif'
>;
