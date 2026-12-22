interface Manifest {
  length: number; offset: number; crc: number[];
  parts: {file: string; size: number; sha: string}[];
}

const storage = "ng4.download";
function hex(data: Uint8Array) {
  return Array.from(data, b => b.toString(16).padStart(2, "0")).join("");
}

export async function exchange(action: "issue" | "activate", token = "") {
  let owner = window.localStorage.getItem(storage);
  if (!owner || !/^[a-f0-9]{64}$/.test(owner)) {
    if (action !== "issue") throw Error("403");
    owner = hex(crypto.getRandomValues(new Uint8Array(32)));
    window.localStorage.setItem(storage, owner);
    if (window.localStorage.getItem(storage) !== owner) throw Error("storage");
  }
  const [id, device] = token.split(".");
  const r = await fetch("/api/pass", {method:"POST", headers:{"Content-Type":"application/json"},
    body: JSON.stringify({action, owner, id, device}), cache: "no-store"});
  if (!r.ok) throw Error(String(r.status));
  return r.json() as Promise<{id?:string;proof?:string}>;
}

export function personalize(zip: Uint8Array<ArrayBuffer>, m: Manifest, id: string) {
  if (!/^[0-9a-f]{32}$/.test(id) || zip.length !== m.length ||
      new TextDecoder().decode(zip.slice(m.offset, m.offset+32)) !== "0".repeat(32))
    throw Error("bundle");
  const tag = new TextEncoder().encode(id);
  zip.set(tag, m.offset);
  let crc = -1;
  for (const byte of tag) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++)
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  const view = new DataView(zip.buffer);
  for (const offset of m.crc) view.setUint32(offset, (crc ^ -1) >>> 0, true);
  return zip;
}

export async function bundle(onProgress: (progress: number) => void) {
  const res = await fetch("/files/index.json", {cache: "no-cache"});
  if (!res.ok) throw Error("manifest");
  const m: Manifest = await res.json();
  const buffer = new Uint8Array(m.length);
  let offset = 0;
  for (const part of m.parts) {
    const response = await fetch("/files/" + part.file);
    if (!response.ok || !response.body) throw Error("transfer");
    const reader = response.body.getReader();
    const start = offset;
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      buffer.set(value, offset);
      offset += value.byteLength;
      onProgress(Math.min(99, Math.floor(100 * offset / m.length)));
    }
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", buffer.subarray(start,offset)));
    if (offset-start !== part.size || hex(digest) !== part.sha) throw Error("integrity");
  }
  const {id} = await exchange("issue");
  if (!id) throw Error("issue");
  personalize(buffer, m, id);
  return URL.createObjectURL(new Blob([buffer], { type: "application/zip" }));
}
