import type { Metadata } from "next";
import "./globals.css";

const url = "https://nightgold-tannbruch.damianmischitz12.chatgpt.site";
export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: "NACHTGOLD – Unter Tage | Kostenlos für Windows",
  description: "In Tannbruch verkaufst du nachts Schmuck. Die Kameras zeigen, was du mit bloßem Auge übersiehst. Hol dir das Horror-Spiel für Windows.",
  icons: {icon:"/favicon.svg"},
  openGraph:{title:"NACHTGOLD · Unter Tage",description:"Schürfe Gold, schmiede Schmuck und behalte deine Kunden im Auge. Jetzt kostenlos für Windows.",type:"website",url,
    images:[{url:"/shop.webp",width:1600,height:900,alt:"Nightgold Jewelers, Tannbruch"}]},
  twitter:{card:"summary_large_image",title:"NACHTGOLD · Unter Tage",images:["/shop.webp"]}
};
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="de"><body>{children}</body></html>;
}
