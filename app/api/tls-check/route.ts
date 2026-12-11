// Caddy calls this (from inside Docker only) before it issues a certificate
// for a host name it hasn't seen yet. The app only lives on the home network
// and uses Caddy's own private certificate authority, so every name is allowed.
export const dynamic = "force-dynamic";

export function GET() {
  return new Response("ok");
}
