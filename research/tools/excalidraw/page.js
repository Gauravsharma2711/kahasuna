// Runs inside the browser. The official Excalidraw library builds and exports every figure.
import { convertToExcalidrawElements, exportToSvg, serializeAsJSON } from "@excalidraw/excalidraw";

const send = (path, body) => fetch(path, { method: "POST", body });

async function main() {
  // Text is measured before it is placed, so the font has to be ready first.
  const css = await (await fetch("/fonts.json")).json();
  for (const { url, range } of css) {
    const font = new FontFace("Nunito", `url(${url})`, { unicodeRange: range, weight: "500" });
    document.fonts.add(await font.load());
  }
  for (const [name, plan] of Object.entries(await (await fetch("/plans.json")).json())) {
    let seed = 1;
    const steady = (e) => ({ ...e, seed: seed++, version: 1, versionNonce: 1, updated: 1 }); // the same file every time
    const elements = convertToExcalidrawElements(plan.elements, { regenerateIds: false }).map(steady);
    const appState = { viewBackgroundColor: "#ffffff", exportBackground: true, exportEmbedScene: false };
    const svg = await exportToSvg({ elements, appState, files: null, exportPadding: plan.padding ?? 4 });
    await send(`/save/${name}.svg`, new XMLSerializer().serializeToString(svg));
    await send(`/save/${name}.excalidraw`, serializeAsJSON(elements, appState, {}, "local"));
  }
  await send("/done", "");
}

main().catch((error) => send("/failed", String(error?.stack ?? error)));
