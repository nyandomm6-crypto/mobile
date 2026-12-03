// Edge Function Supabase (Deno) : upload / suppression des images dans le bucket "radio-media".
// Elle vérifie le Firebase ID Token ET que l'utilisateur est administrateur (document admins/{uid}).
// Variables : FIREBASE_PROJECT_ID (à ajouter), SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY (fournies automatiquement).
// IMPORTANT : désactiver « Verify JWT » pour cette fonction (le token est un token Firebase, pas Supabase).
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5";

const PROJECT_ID = Deno.env.get("FIREBASE_PROJECT_ID")!;
const BUCKET = "radio-media";
const MAX_BYTES = 2 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

const JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function requireAdmin(req: Request): Promise<void> {
  const header = req.headers.get("authorization") ?? "";
  if (!header.startsWith("Bearer ")) throw { status: 401, message: "Authentification requise." };
  const token = header.slice(7);
  let uid: string;
  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${PROJECT_ID}`,
      audience: PROJECT_ID,
    });
    uid = String(payload.sub);
  } catch {
    throw { status: 401, message: "Token invalide ou expiré." };
  }
  // Lecture de admins/{uid} avec le token de l'utilisateur : les règles Firestore autorisent chacun à lire son propre document
  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/admins/${uid}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!res.ok) throw { status: 403, message: "Accès réservé aux administrateurs." };
}

function matchesSignature(b: Uint8Array, mime: string): boolean {
  const txt = (s: number, e: number) => String.fromCharCode(...b.slice(s, e));
  if (mime === "image/jpeg") return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (mime === "image/png") return b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  if (mime === "image/webp") return txt(0, 4) === "RIFF" && txt(8, 12) === "WEBP";
  return false;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);
  try {
    await requireAdmin(req);
    const body = await req.json();

    if (body.action === "upload") {
      const mime = body.mimeType;
      if (typeof mime !== "string" || !TYPES[mime]) throw { status: 400, message: "Format d'image non supporté (JPG, PNG ou WebP)." };
      if (typeof body.data !== "string" || !body.data) throw { status: 400, message: "Fichier manquant." };
      const bytes = Uint8Array.from(atob(body.data), (c) => c.charCodeAt(0));
      if (bytes.length === 0 || bytes.length > MAX_BYTES) throw { status: 400, message: "Image vide ou trop lourde (2 Mo maximum)." };
      if (!matchesSignature(bytes, mime)) throw { status: 400, message: "Le contenu ne correspond pas au format annoncé." };

      const path = `logos/${crypto.randomUUID()}.${TYPES[mime]}`; // nom généré côté serveur
      const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: mime, upsert: false });
      if (error) throw { status: 502, message: "Échec de l'envoi de l'image vers le stockage." };
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      return json({ imageUrl: data.publicUrl, imagePath: path }, 201);
    }

    if (body.action === "delete") {
      if (typeof body.path !== "string" || !/^(logos|covers|notifications)\/[\w.-]+$/.test(body.path)) {
        throw { status: 400, message: "Chemin invalide." };
      }
      const { error } = await supabase.storage.from(BUCKET).remove([body.path]);
      if (error) throw { status: 502, message: "Suppression impossible." };
      return json({ ok: true });
    }

    throw { status: 400, message: "Action inconnue." };
  } catch (e) {
    const err = e as { status?: number; message?: string };
    if (!err.status) console.error(e);
    return json({ error: err.message ?? "Erreur interne." }, err.status ?? 500);
  }
});
