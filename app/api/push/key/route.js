import { NextResponse } from "next/server";
import { pushEnabled, publicKey } from "@/lib/push";
export const dynamic = "force-dynamic";
// Clé publique pour s'abonner ; vide si les notifications ne sont pas configurées
export function GET() { return NextResponse.json({ enabled: pushEnabled(), key: pushEnabled() ? publicKey() : "" }); }
