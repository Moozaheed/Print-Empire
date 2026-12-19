import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/outfit/latin-400.css";
import "@fontsource/outfit/latin-500.css";
import "@fontsource/outfit/latin-600.css";
import "@fontsource/outfit/latin-700.css";
import App from "./App";
import "./index.css";
import { installLinkNavigation, redirectLegacyHash } from "./lib/router";

redirectLegacyHash();
window.addEventListener("hashchange", redirectLegacyHash); // an old #/product/x link opened while the site is already open
installLinkNavigation();

const root = document.getElementById("root")!;
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Pages are pre-rendered at build time, so attach to the existing HTML. In dev there is none.
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
