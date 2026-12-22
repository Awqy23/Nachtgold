import { env } from "cloudflare:workers";
import { pass, signerReady } from "../../../lib/pass";
let checked = false;
export async function POST(request: Request) {
  try {
    const secret = (env as Cloudflare.Env & {NIGHTGOLD_SIGNER?: string}).NIGHTGOLD_SIGNER;
    if (process.env.NODE_ENV === "production" && !checked) {
      if (!secret || !await signerReady(secret)) throw Error("not ready");
      checked = true;
    }
    return await pass(request, env.DB, secret);
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503, headers: {"Cache-Control": "no-store"} });
  }
}
