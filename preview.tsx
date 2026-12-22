import React from "react";
import {createRoot} from "react-dom/client";
import GamePage from "./app/page";
import "./app/globals.css";

const host = "https://nightgold-tannbruch.damianmischitz12.chatgpt.site/";
if (location.hash.startsWith("#activate=")) {
  location.replace(host + location.hash);
} else {
  createRoot(document.getElementById("root")!).render(
    <div onClickCapture={e=>{
      const target = e.target as HTMLElement;
      if (target.closest(".buttons a")) {
        e.preventDefault();
        location.assign(host+"play.html");
        return;
      }
      if (target.closest(".winlink, .intro .primary")) {
        e.preventDefault();
        e.stopPropagation();
        location.assign(host);
      }
    }}>
      <GamePage/>
    </div>
  );
}
