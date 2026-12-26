import { env } from "cloudflare:workers";
import { coop } from "../../../lib/coop";

export async function POST(request: Request) {
  if(!env.DB) return Response.json({error:"unavailable"}, {status:503});
  return coop(request, env.DB);
}
