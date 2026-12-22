const respond = (data: object, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const deny = (status = 400) => respond({ error: "unavailable" }, status);
const hex = (x: unknown, n: number): x is string =>
  typeof x === "string" && x.length === n && /^[0-9a-f]+$/.test(x);
const enc = new TextEncoder();
const hash = async (s: string) => {
  const b = await crypto.subtle.digest("SHA-256", enc.encode(s));
  return Array.from(new Uint8Array(b), v => v.toString(16).padStart(2, "0")).join("");
};
async function sign(secret: string, id: string, device: string) {
  const key = await crypto.subtle.importKey("pkcs8",
    Uint8Array.from(atob(secret), s => s.charCodeAt(0)),
    {name: "RSASSA-PKCS1-v1_5", hash: "SHA-256"}, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode("NG4|" + id + "|" + device));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}
// Fail early if production cannot sign receipts accepted by the distributed client.
const releaseSpki = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAzTfO4R94SKWe/38trLNMApkThtKzjTb/Lku5xA2C+NKK3gAn9pn6IzLUozTLuSpvMQWS/qQ3ti1X+0z4CbiTfGOPhNteikQDxDJGfPzplVJOnnWfWHt3wXF8Qq3cMt7DDmwChaVfpXM1pSDGkj90yyGkgD/76N0M7pZ5l4Szisql/VHuhH7f5JqwB1IVMMpYqw6/6D0ZSreVYuGghwR+FV/hFsPROq+0aPa05Qko9uPk4YSLzgBvgzWN+Tq7Lx0bkz/RuGBauUs0/pxNn2jMTccl+XbbskbdeG+CGUJx5/H+JFRooIeA2YlH+CC6mq7fHC6IGUdgX7cRvsVHUB3SIQIDAQAB";
export async function signerReady(secret: string) {
  const challenge = crypto.randomUUID();
  const pub = await crypto.subtle.importKey("spki", Uint8Array.from(atob(releaseSpki), c => c.charCodeAt(0)),
    {name: "RSASSA-PKCS1-v1_5", hash:"SHA-256"},false,["verify"]);
  const signature = await sign(secret, "self-test", challenge);
  return crypto.subtle.verify("RSASSA-PKCS1-v1_5",pub,Uint8Array.from(atob(signature),c=>c.charCodeAt(0)),
    enc.encode("NG4|self-test|"+challenge));
}

type Row = {device: string | null, proof: string | null};
export async function pass(request: Request, db?: D1Database, secret?: string) {
  if (!db) return deny(503);
  if (!request.headers.get("content-type")?.startsWith("application/json") ||
      Number(request.headers.get("content-length")) > 900) return deny();
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object") return deny();
  const { action, owner, id, device } = data as Record<string,unknown>;
  if (action === "verify") {
    if (!hex(id, 32) || !hex(device, 64)) return deny();
    const row = await db.prepare("SELECT proof FROM passes WHERE id=? AND device=?")
        .bind(id, device).first<Row>();
    return respond({ proof: row?.proof || "" });
  }
  if (!hex(owner, 64)) return deny();
  const identity = await hash(owner);
  if (action === "issue") {
    const next = crypto.randomUUID().replaceAll("-", "");
    await db.prepare("INSERT INTO passes (id, owner, created) VALUES (?, ?, ?)")
        .bind(next, identity, Date.now()).run();
    return respond({ id: next });
  }
  if (action !== "activate" || !hex(id, 32) || !hex(device, 64)) return deny();
  const row = await db.prepare("SELECT device, proof FROM passes WHERE id=? AND owner=?")
      .bind(id, identity).first<Row>();
  if (!row) return deny(403);
  if (row.device && row.device !== device) return deny(409);
  if (row.proof) return respond({ proof: row.proof });
  if (!secret) return deny(503);
  const proof = await sign(secret, id, device);
  const update = await db.prepare(
      "UPDATE passes SET device=?, proof=? WHERE id=? AND owner=? AND (device IS NULL OR device=?)")
      .bind(device, proof, id, identity, device).run();
  if (update.meta.changes !== 1) return deny(409);
  return respond({ proof });
}
