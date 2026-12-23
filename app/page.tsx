"use client";
import {useEffect, useRef, useState} from "react";
import { Check, ChevronDown, Copy, Expand, Globe2, Grid2X2, Link2, Menu, Play, Plus, X } from "lucide-react";
import {lang, type Language} from "./copy";
import {bundle, exchange} from "../lib/download";

import {version, downloadSize} from "../lib/release";

const pics=["cast.jpg","mine.jpg","camera.jpg","luxury.jpg","watch.jpg","scan.jpg","build.webp","blindspot.jpg"];
const name=`Nightgold_${version}_Win64.zip`;
type Panel="activation"|"trailer"|"download"|"picture"|null;

function Gem() {
 return <svg viewBox="0 0 52 41" width="39" height="32" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.85" aria-hidden="true">
   <path d="M2 14 12 2h28l10 12-24 25zM2 14h48M12 2l6 12 8 25 8-25 6-12M18 14l8-12 8 12"/>
 </svg>;
}
function Windows() {
 return <svg viewBox="0 0 22 22" width="19" height="19" fill="currentColor" aria-hidden="true">
  <path d="M0 0h10v10H0zm12 0h10v10H12zM0 12h10v10H0zm12 0h10v10H12z"/>
 </svg>;
}
function Brand({text}:{text:string}) {
 const i=text.indexOf("GOLD")>0?text.indexOf("GOLD"):4;
 return <>{text.substring(0,i)}<span>{text.substring(i)}</span></>;
}
export default function GamePage() {
 const [language,setLanguage]=useState<Language>("de");
 const [panel,setPanel]=useState<Panel>(null);
 const [all,setAll]=useState(false);
 const [index,setIndex]=useState(0);
 const [menu,setMenu]=useState(false);
 const [notice,setNotice]=useState("");
 const [token,setToken]=useState("");
 const [proof,setProof]=useState("");
 const [working,setWorking]=useState(false);
 const [error,setError]=useState("");
 const [percent,setPercent]=useState(0);
 const [downloading,setDownloading]=useState(false);
 const [file,setFile]=useState("");
 const [copied,setCopied]=useState("");
 const [showCode,setShowCode]=useState(false);
 const dlg=useRef<HTMLDialogElement>(null);
 const c=lang[language];
 const move=(d:number)=>setIndex(i=>(i+pics.length+d)%pics.length);
 useEffect(()=>{
   let l="de";
   try{l=localStorage.getItem("ng4.lang") || "de"}catch{}
   if (l==="en"||l==="it") setLanguage(l);
   const getToken=()=>{
    const match=/^#activate=([0-9a-f]{32}\.[0-9a-f]{64})$/.exec(location.hash);
    if(match){setToken(match[1]);setProof("");setShowCode(false);setNotice("");setPanel("activation")}
   };
   getToken();
   window.addEventListener("hashchange",getToken);
   return ()=>window.removeEventListener("hashchange",getToken);
 },[]);
 useEffect(()=>{
  document.documentElement.lang=language;
  document.title=c.brand+" · "+c.episode+" | "+c.free;
 },[language,c]);
 useEffect(()=>{
   if(!panel){dlg.current?.close();return}
   setMenu(false);
   dlg.current?.showModal();
   const key=(e:KeyboardEvent)=>{
     if(panel!=="picture")return;
     if(e.key==="ArrowLeft")move(-1);
     if(e.key==="ArrowRight")move(1);
   };
   window.addEventListener("keydown",key);
   return ()=>window.removeEventListener("keydown",key);
 },[panel]);
 useEffect(()=>()=>{if(file)URL.revokeObjectURL(file)},[file]);
 function switchLanguage(value: Language) {
   setLanguage(value);
   try{localStorage.setItem("ng4.lang",value)}catch{}
 }
 function close() {
   if(panel==="activation")history.replaceState(null,"","/");
   setPanel(null);
 }
 async function copy(value:string,type:string) {
   try{await navigator.clipboard.writeText(value);setCopied(type);setTimeout(()=>setCopied(""),2300)}
   catch{window.prompt(type==="code"?c.copy:c.share,value)}
 }
 async function activate(){
   setWorking(true);setNotice("");
   try{
    const reply=await exchange("activate",token);
    if(!reply.proof) throw Error();
    setProof(reply.proof);
   }catch(e){setNotice(e instanceof Error&&e.message?e.message:"retry")}
   finally{setWorking(false)}
 }
 async function download() {
   setPanel("download");
   if(downloading || file)return;
   setError("");setDownloading(true);setPercent(0);
   try{
    const url=await bundle(setPercent);
    setFile(url);setPercent(100);
    const a=document.createElement("a");
    a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
   }catch{setError("download")}
   finally{setDownloading(false)}
 }
 const languages=<label className="lang"><Globe2 size={17}/><span>{language.toUpperCase()}</span><ChevronDown size={15}/>
   <select aria-label={c.language} value={language} onChange={e=>switchLanguage(e.target.value as Language)}>
    <option value="de">Deutsch</option><option value="en">English</option><option value="it">Italiano</option>
   </select></label>;
 const logo=<a className="logo" href="#start" aria-label={c.brand} onClick={()=>setMenu(false)}><Gem/><span><Brand text={c.brand}/></span></a>;
 const share=<button className="share" type="button" onClick={()=>copy(location.origin+"/","url")}>{copied==="url"?<Check size={17}/>:<Link2 size={17}/>}<span>{copied==="url"?c.copied:c.share}</span></button>;
 return <>
  <main>
   <div id="start" className="hero">
    <div className="sky" aria-hidden="true"></div>
    <header>
     <div className="wrap bar">
      {logo}
      <nav className={menu?"open":""}>
       <button onClick={()=>setPanel("trailer")}>Trailer</button>
       <a href="#gallery" onClick={()=>setMenu(false)}>{c.gallery}</a>
       <a href="#help" onClick={()=>setMenu(false)}>{c.help}</a>
      </nav>
      <div className="actions">{languages}{share}<button className="burger" aria-label={menu?c.close:"Menu"} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></div>
     </div>
    </header>
    <div className="wrap heroContent">
      <div className="kicker"><i/> Tannbruch <b>·</b> 2003</div>
      <h1 className={language==="it"?"long":""}><Brand text={c.brand}/></h1>
      <div className="subtitle"><i/>{c.episode}<i/></div>
      <p className="lead">{c.lead}</p>
      <div className="buttons">
       <a className="primary" href="/play.html"><Play size={17} fill="currentColor"/>{{de:"Im Browser spielen",en:"Play in browser",it:"Gioca nel browser"}[language]}</a>
       <button className="secondary" onClick={()=>setPanel("trailer")}><Play size={18} fill="currentColor"/>{c.trailer}</button>
      </div>
      <div className="specs"><button className="winlink" onClick={download}><Windows/>{downloading?percent+" %":c.download} · Windows x64</button><em/>{downloadSize}<em/>v{version}</div>
    </div>
   </div>
   <section id="gallery" className="wrap gallery">
    <div className="heading"><h2>{c.gallery}</h2><i/><button onClick={()=>setAll(!all)} aria-expanded={all}><Grid2X2 size={16}/>{all?c.less:c.all}</button></div>
    <div className="grid">
     {pics.slice(0,all?8:4).map((src,i)=><button onClick={()=>{setIndex(i);setPanel("picture")}} className="shot" key={src}>
       <img width="640" height="360" src={"/"+src} alt={c.shots[i]}/><span><Expand size={18}/></span>
     </button>)}
    </div>
   </section>
   <section id="help" className="wrap faq">
    <div className="intro">
      <div className="kicker"><i/>{c.help}</div><h2>{c.start}</h2><p>{c.helpText}</p>
      <button className="primary" onClick={download}><Windows/>{downloading?percent+" %":c.download}</button>
    </div>
    <div className="qa">
     {c.faq.map(([q,a],i)=><details key={i}><summary>{q}<Plus size={19}/></summary><p>{a}</p></details>)}
    </div>
   </section>
  </main>
  <footer><div className="wrap foot">{logo}<span><strong style={{color:"var(--gold)",fontWeight:500}}>© 2026 Diamond Productions</strong> · <a href="/release-sha256.txt" target="_blank" rel="noopener">{{de:"Prüfsummen",en:"Checksums",it:"Somme di controllo"}[language]}</a><br/>{c.warning}</span>{share}</div></footer>
  <dialog ref={dlg} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===dlg.current)close()}} aria-label={panel==="trailer"?"Trailer":panel==="picture"?c.shots[index]:panel==="activation"?c.activate:c.download} className={panel==="trailer"||panel==="picture"?"media":"window"}>
   {panel&&<div className="inside">
    <button className="close" onClick={close} aria-label={c.close}><X size={21}/></button>
    {panel==="trailer"&&<video controls autoPlay playsInline poster="/shop.webp" src={`/nightgold.mp4?v=${version}`} aria-label="Gameplay trailer"/>}
    {panel==="picture"&&<><img className="full" src={"/"+pics[index]} alt={c.shots[index]}/><div className="caption">{c.shots[index]}</div>
      <div className="thumbs">{pics.map((src,i)=><button key={src} onClick={()=>setIndex(i)} aria-pressed={i===index}><img src={"/"+src} alt={c.shots[i]}/></button>)}</div></>}
    {panel==="download"&&<div className="dialogbody" aria-live="polite">
       <div className="kicker"><Gem/>{c.brand}</div>
       <h2>{error?c.download:file?c.ready:c.preparing}</h2>
       {!file&&!error&&<div className="progress"><progress max="100" value={percent}/><span>{percent}%</span></div>}
       {error?<><p>{c.failed}</p><button className="primary" onClick={download}>{c.retry}</button></>:<>
        <p className="specs">{c.freeText} · {downloadSize}</p><ol>{c.steps.map(s=><li key={s}>{s}</li>)}</ol>
        {file&&<a href={file} download={name} className="primary"><Windows/>{c.again}</a>}
       </>}
    </div>}
    {panel==="activation"&&<div className="dialogbody" aria-live="polite">
       <div className="kicker"><Gem/>{c.brand}</div>
       <h2>{proof?c.success:c.activate}</h2>
       {proof?<><p>{c.done}</p><button className="primary" onClick={()=>copy(proof,"code")}><Copy size={18}/>{copied==="code"?c.copied:c.copy}</button>
         <button className="reveal" aria-expanded={showCode} onClick={()=>setShowCode(!showCode)}>{c.manual}</button>
         {showCode&&<textarea readOnly aria-label={c.manual} spellCheck={false} rows={4} value={proof} onClick={e=>e.currentTarget.select()} onFocus={e=>e.currentTarget.select()}/>}
         </>:
       <><p>{notice?(notice==="403"?c.wrong:notice==="409"?c.used:c.error):c.before}</p>
         {notice==="403"||notice==="409"?<button className="primary" onClick={()=>{close();download()}}><Windows/>{c.download}</button>:
          <button className="primary" onClick={activate} disabled={working}><Check size={19}/>{working?c.wait:c.yes}</button>}
       </>}
       <div className="locale">{languages}</div>
    </div>}
   </div>}
  </dialog>
 </>;
}
