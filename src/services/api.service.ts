// Plus de backend Firebase (forfait gratuit Spark) : ce fichier ne garde que la traduction des erreurs.
export function apiError(e: unknown): string {
  const err = e as { code?: string; message?: string };
  if (err.code === 'permission-denied') return 'Action non autorisée.';
  if (err.code === 'unavailable') return 'Problème de connexion réseau.';
  return err.message ?? 'Une erreur est survenue.';
}
