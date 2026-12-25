import { createRoot } from "react-dom/client";
import "@fontsource-variable/gabarito";
import "./shop.css";
import { App } from "./App";
import { PRODUCTS } from "./data";
createRoot(document.getElementById("root")!).render(<App />);
if ("serviceWorker" in navigator && import.meta.env.PROD) navigator.serviceWorker.register("./sw.js").then(() => navigator.serviceWorker.ready).then(r => { const here = (f: string) => new URL(f, location.href).href; r.active?.postMessage([...new Set([here("./"), ...performance.getEntriesByType("resource").map(e => e.name), ...PRODUCTS.map(p => here(`./img/${p.id}.webp`))])]); }).catch(() => { /* The shop just needs a connection. */ });
