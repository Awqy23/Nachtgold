import {existsSync} from "node:fs";
import {mkdir, writeFile} from "node:fs/promises";
const base = "https://nightgold-tannbruch.damianmischitz12.chatgpt.site/";
const media = ["body.ttf","mono.ttf","serif.ttf","cormorant-garamond.txt","dm-mono.txt","inter.txt",
 "build.webp","camera.jpg","ghost.jpg","luxury.jpg","mine.jpg","queue.jpg","scan.jpg","watch.jpg",
 "shop.webp","tannbruch.webp","nightgold.mp4"];
await mkdir("public",{recursive:true});
for(const f of media){
 const path="public/"+f;
 if(existsSync(path))continue;
 const res=await fetch(base+f);
 if(!res.ok) throw Error(f+" "+res.status);
 await writeFile(path,new Uint8Array(await res.arrayBuffer()));
}
