// Les fichiers sont envoyés à Supabase Storage UNIQUEMENT par le backend
// (clé secrète jamais exposée dans l'application). Voir radioService.uploadLogo().
// Ce service ne sert qu'à valider l'image côté frontend avant l'envoi.
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function validateImage(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return 'Format d’image non supporté (JPG, PNG ou WebP).';
  if (file.size > MAX_IMAGE_BYTES) return 'Image trop lourde (2 Mo maximum).';
  return null;
}
