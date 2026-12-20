import { NextResponse } from "next/server";
import { handleUpload } from "@vercel/blob/client";
import { isAdmin } from "@/lib/auth";
import { SLOTS } from "@/lib/media";

// Jeton d'envoi direct navigateur → stockage Blob (la photo ne passe pas par le serveur).
export async function POST(req) {
  const body = await req.json().catch(() => null);
  if (!body?.type) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  // La demande de jeton vient du navigateur de l'admin ; l'avis de fin d'envoi vient de Vercel (signé)
  if (body.type === "blob.generate-client-token" && !(await isAdmin(req))) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  try {
    const r = await handleUpload({ body, request: req,
      onBeforeGenerateToken: async (pathname) => {
        const slot = pathname.split("/")[0];
        if (!SLOTS.includes(slot)) throw new Error("Emplacement inconnu.");
        return { allowedContentTypes: ["image/jpeg", "image/png", "image/webp"], maximumSizeInBytes: 15 * 1024 * 1024, addRandomSuffix: true, cacheControlMaxAge: 31536000 };
      },
      onUploadCompleted: async () => {} });
    return NextResponse.json(r);
  } catch (e) { return NextResponse.json({ error: e.message || "Envoi impossible." }, { status: 400 }); }
}
