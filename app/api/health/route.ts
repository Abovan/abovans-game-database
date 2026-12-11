import { APP_VERSION } from "@/lib/app-info";

// Used by Docker's healthcheck and by people checking that the app is up.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ status: "ok", version: APP_VERSION, time: new Date().toISOString() });
}
