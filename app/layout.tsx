import type { Metadata } from "next";
import "./globals.css";

const url = "https://nightgold-tannbruch.officialaway.chatgpt.site";
export const metadata: Metadata = {
  authors: [{name:"Diamond Productions"}],
  creator: "Diamond Productions",
  metadataBase: new URL(url),
  title: "NACHTGOLD – Hinter dir | Gratis im Browser und für Windows",
  description: "Verkaufe nachts Schmuck in Tannbruch und entlarve Monster. Manche verraten sich erst, wenn du hinter ihnen stehst. Jetzt im Browser spielen.",
  icons: {icon:"/favicon.svg"},
  openGraph:{title:"NACHTGOLD · Hinter dir",description:"Schürfe Gold, schmiede Schmuck und behalte deine Kunden im Auge. Kostenlos im Browser und für Windows.",type:"website",url,
    images:[{url:"/shop.webp",width:1600,height:900,alt:"Nightgold Jewelers, Tannbruch"}]},
  twitter:{card:"summary_large_image",title:"NACHTGOLD · Hinter dir",images:["/shop.webp"]}
};
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="de"><body>{children}</body></html>;
}
