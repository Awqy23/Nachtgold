import {existsSync} from "node:fs";
import {version} from "../lib/release.ts";
import {mkdir, writeFile} from "node:fs/promises";
const base = "https://nightgold-tannbruch.officialaway.chatgpt.site/";
const media = ["body.ttf","mono.ttf","serif.ttf","cormorant-garamond.txt","dm-mono.txt","inter.txt",
 "build.webp","camera.jpg","blindspot.jpg","luxury.jpg","mine.jpg","cast.jpg","scan.jpg","watch.jpg",
 "shop.webp","tannbruch.webp","nightgold.mp4","release-sha256.txt"];
await mkdir("public",{recursive:true});
for(const f of media){
 const path="public/"+f;
 const marker="public/.nightgold-"+version;
 const movie=f==="nightgold.mp4";
 if(f!=="release-sha256.txt" && existsSync(path) && (!movie || existsSync(marker)))continue;
 const res=await fetch(base+f+(movie?"?v="+version:""));
 if(!res.ok) throw Error(f+" "+res.status);
 await writeFile(path,new Uint8Array(await res.arrayBuffer()));
 if(movie)await writeFile(marker,"");
}
