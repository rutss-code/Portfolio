import { createElement } from "react";
import { createRoot } from "react-dom/client";
import Lanyard from "./Lanyard.js";

const el = document.getElementById("lanyard-root");

if (el) {
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  createRoot(el).render(
    createElement(Lanyard, {
      frontImage: "/images/rutuja-photo.png",
      imageFit: "cover",
      cardColor: css("--cream") || "#f4efe1",
      strapColor: css("--yellow") || "#f5c518",
      metal: "gold",
      strapLength: 0.45,
      size: 0.55,
    })
  );
}