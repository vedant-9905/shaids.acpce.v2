import { isGoogleDriveConfigured } from "@/lib/google-drive";
import { noStoreJson, verifyAdminCaller } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const verified = await verifyAdminCaller(req);
  if (!verified.ok) {
    return noStoreJson({ error: verified.error }, verified.status);
  }
  return noStoreJson({ configured: isGoogleDriveConfigured() });
}
