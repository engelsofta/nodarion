import { deviceIcon, esc } from "./panel-formatters.mjs?v=1.32.0";
import { panelLocale, t as panelText } from "./panel-i18n.mjs?v=1.32.0";

const english = {
  "Mesh-Karte": "Mesh map",
  "Mesh-Knoten": "Mesh nodes",
  "Uplink nicht gemeldet": "Uplink not reported",
  "Endgeräte": "clients",
  "Keine Geräte eingeblendet.": "No devices visible.",
  "Zuletzt gemeldete Topologie": "Last reported topology",
  "Keine Mesh-Knoten gemeldet": "No mesh nodes reported",
  "Warte auf FRITZ!Box-Topologiedaten.": "Waiting for FRITZ!Box topology data.",
  "FRITZ!Box-Verbindung in Nodarion einrichten.": "Set up the FRITZ!Box connection in Nodarion.",
  "Ein Gerät für Verbindungsdetails auswählen.": "Select a device for connection details.",
  "Kein aktiver Mesh-Link gemeldet": "No active mesh link reported",
  "Weg zum Mesh-Master": "Path to the mesh master",
  "Mesh-Master": "Mesh master",
  "Verbindungstyp unbekannt": "Unknown link type",
  "Keine Linkrate gemeldet": "No link rate reported",
  "Signal unbekannt": "Unknown signal",
  "Stark": "Strong",
  "Mittel": "Fair",
  "Schwach": "Weak",
};
const t = (label) => panelLocale === "de" ? label : english[label] ?? panelText(label);
export const meshMapLabel = () => t("Mesh-Karte");

export const meshStyles = `
  .mesh-map {
    position: relative;
    --mesh-lan: #6ce3fc;
    --mesh-powerline: #c4a0ff;
    --mesh-accent: #ffd594;
    --mesh-highlight: rgba(255,255,255,.12);
    --mesh-pane: rgba(18,21,28,.32);
    --mesh-strong: #85ebae;
    --mesh-fair: #ffd177;
    --mesh-weak: #ff858a;
    --mesh-unknown: #98a4bd;
    padding: clamp(14px, 2.5vw, 28px);
    border: 1px solid #35425c;
    border-radius: 22px;
    color: #eaf0fc;
    background: radial-gradient(ellipse at 50% 28%, #1b2a44, #101827 72%);
  }
  .mesh-map [hidden] { display: none !important; }
  .mesh-heading, .mesh-legend {
    display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  }
  .mesh-heading { justify-content: space-between; margin-bottom: 16px; }
  .mesh-heading h2 { margin: 0; font-size: clamp(22px, 3vw, 34px); letter-spacing: -.04em; }
  .mesh-count, .mesh-empty { margin: 5px 0 0; color: #bcc8dd; }
  .mesh-status {
    display: inline-flex; align-items: center; gap: 7px; padding: 6px 10px;
    color: #ffd177; border: 1px solid currentColor; border-radius: 999px; font-size: 11px;
  }
  .mesh-status.fresh { color: var(--mesh-strong); letter-spacing: .12em; }
  .mesh-status i, .mesh-device i { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
  .mesh-scroll { overflow: auto; height: clamp(280px, 65vh, 860px); min-width: 0; }
  .mesh-scroll.can-pan { cursor: grab; user-select: none; }
  .mesh-scroll.is-panning, .mesh-scroll.is-panning .mesh-node { cursor: grabbing; }
  .mesh-canvas { position: relative; overflow: clip; }
  .mesh-heading small { margin-left: auto; color: var(--ns-muted); }
  .mesh-map .mesh-node:not(.client) { --node-size: 46px; z-index: 2; }
  .mesh-map .mesh-node.master { --node-size: 58px; }
  .mesh-map .mesh-node:not(.client) strong { font-size: 13px; font-weight: 550; }
  .mesh-lines line.backhaul { stroke-width: 3.4; opacity: .94; }
  .mesh-stage {
    position: absolute; transform-origin: top left;
    min-width: max(290px, calc(var(--stage-width, 310px) * var(--rings, 1)));
    height: max(clamp(340px, 50vw, 490px), calc(var(--stage-height, 300px) * var(--rings, 1)));
    isolation: isolate;

  }
  .mesh-lines { position: absolute; inset: 0; overflow: visible; pointer-events: none; }
  .mesh-lines line {
    stroke: var(--mesh-unknown); stroke-width: 1.65; opacity: .68;
    stroke-linecap: round; vector-effect: non-scaling-stroke;
    stroke-dasharray: 4 6; transition: stroke .25s, opacity .25s, stroke-width .25s;
    animation: mesh-link-in .75s both;
  }
  .mesh-lines [data-quality="lan"] { stroke: var(--mesh-lan); stroke-dasharray: none; }
  .mesh-lines [data-quality="strong"] { stroke: var(--mesh-strong); }
  .mesh-lines [data-quality="fair"] { stroke: var(--mesh-fair); }
  .mesh-lines [data-quality="weak"] { stroke: var(--mesh-weak); }
  .mesh-lines [data-quality="powerline"] { stroke: var(--mesh-powerline); stroke-dasharray: none; }
  .mesh-lines [data-quality="unreported"] { stroke: #98a4bd; stroke-dasharray: 2 8; opacity: .55; }
  .mesh-stage.has-path line:not(.on-path) { opacity: .26; }
  .mesh-lines .on-path { stroke-width: 4; filter: drop-shadow(0 0 5px #71dfff9c); }
  .mesh-map .mesh-stage .mesh-lines line.is-hovered {
    stroke-width: 4; opacity: 1; filter: drop-shadow(0 0 4px currentColor);
  }
  .mesh-node {
    position: absolute; z-index: 1; display: grid; justify-items: center;
    width: var(--node-size); padding: 0; border: 0; border-radius: 11px;
    background: transparent; color: var(--ns-text); font: inherit;
    cursor: grab; touch-action: none;
    transform-origin: 50% calc(var(--node-size) / 2); transform: translate(-50%, calc(-1 * var(--node-size) / 2)) scale(var(--node-compensation, 1));
    --node-size: 44px;
    animation: mesh-link-in .45s both;
  }
  .mesh-node.client { --node-size: 34px; }
  .mesh-legend .radio-sample::before { display: none; }
  .radio-sample svg { margin-right: 5px; vertical-align: middle; }
  .mesh-map:has(.mesh-node.client) .mesh-scroll { max-height: 70vh; }
  .mesh-node:focus-visible { outline: 2px solid #8fe3ff; outline-offset: 4px; }
  .mesh-device {
    position: relative; display: grid; place-items: center;
    box-sizing: border-box; width: var(--node-size); height: var(--node-size);
    border-radius: calc(var(--node-size) * .28);
    --tile-tint: var(--mesh-group-color,var(--mesh-lan));
    --tile-base: #242927;
    --tile-icon: #f7faf9;
    --tile-dot-edge: #26302c;
    --tile-edge: color-mix(in srgb,var(--tile-tint) 42%,#adb8b4);
    color: var(--tile-icon);
    border: 1px solid var(--tile-edge);
    background:
      linear-gradient(155deg,#ffffff38,transparent 58%),
      linear-gradient(170deg,transparent 36%,color-mix(in srgb,var(--tile-tint) 25%,transparent)),
      color-mix(in srgb,var(--tile-tint) 14%,var(--tile-base));
    box-shadow: inset 0 1px 2px #ffffff38,inset 0 -1px 4px #ffffff16,0 3px 9px #0005;
    transition: box-shadow .2s ease, scale .2s ease;
  }
  .mesh-device ha-icon { --mdc-icon-size: 22px; }
  .mesh-node.client ha-icon { --mdc-icon-size: 18px; }
  .mesh-node.master .mesh-device {
    --tile-tint: #e2bc73;
    --tile-base: #403522;
    --tile-edge: #ddbd82;
    box-shadow: inset 0 1px 3px #fff3cc80,inset 0 -1px 5px #f4c87950,0 4px 14px #b58b3b40;
  }
  .mesh-node.master ha-icon { --mdc-icon-size: 30px; }
  .mesh-device i {
    position: absolute; right: 1px; bottom: 1px; color: var(--mesh-strong);
    width: 6px; height: 6px; outline: 1px solid var(--tile-dot-edge);
  }
  .mesh-node.master .mesh-device i { width: 8px; height: 8px; right: 3px; bottom: 3px; }
  .mesh-node.is-handover .mesh-device::after {
    content: ""; position: absolute; inset: -4px; pointer-events: none;
    border: 1px solid var(--mesh-accent); border-radius: inherit;
    animation: mesh-handover-halo 1.5s ease-in-out 2;
  }
  .mesh-lines line.is-handover {
    animation: mesh-handover-link 3s ease-in-out both;
  }
  @keyframes mesh-handover-halo {
    0%, 100% { opacity: 0; scale: .94; }
    45% { opacity: .8; scale: 1.14; }
  }
  @keyframes mesh-handover-link {
    0% { opacity: 0; }
    38%, 68% { opacity: 1; filter: drop-shadow(0 0 3px var(--mesh-accent)); }
  }
  .mesh-node.offline .mesh-device { --tile-tint: #929792; --tile-icon: #c6cbc8; --tile-edge: #828984; }
  .mesh-node.offline .mesh-device i { color: var(--mesh-unknown); }
  .mesh-node:hover .mesh-device, .mesh-node[aria-pressed="true"] .mesh-device {
    scale: 1.06;
    box-shadow: inset 0 1px 3px #ffffff65,0 0 0 2px color-mix(in srgb,var(--tile-tint) 42%,transparent),0 4px 12px #0005;
  }
  .mesh-node strong {
    position: absolute; left: calc(100% + 8px); top: 50%; transform: translateY(-50%);
    width: max-content; max-width: 124px; padding: 2px;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    font-size: 12px; font-weight: 500; line-height: 1.4;
    text-shadow: 0 1px 4px #000c;
  }
  .mesh-node.label-left strong { left: auto; right: calc(100% + 8px); }
  .mesh-node:hover, .mesh-node:focus-visible, .mesh-node[aria-pressed="true"] { z-index: 2; }

  .mesh-map .leaving { pointer-events: none; animation: mesh-link-out .4s both; }
  .mesh-legend { padding: 13px 0; color: #d3def1; font-size: 12px; }
  .mesh-legend span::before {
    content: ""; display: inline-block; width: 13px; margin-right: 5px;
    vertical-align: middle; border-top: 2px dashed var(--mesh-unknown);
  }
  .mesh-legend .lan::before { border-top: 2px solid var(--mesh-lan); }
  .mesh-legend .strong::before { border-color: var(--mesh-strong); }
  .mesh-legend .fair::before { border-color: var(--mesh-fair); }
  .mesh-legend .weak::before { border-color: var(--mesh-weak); }
  .mesh-legend .unreported::before { border-top-style: dotted; }
  .mesh-legend .powerline::before { border-top: 2px solid var(--mesh-powerline); }
  .mesh-details {
    min-height: 54px; padding: 12px; border-radius: 10px; background: #0b1323;
    color: #c1cee5; font-size: 13px; overflow-wrap: anywhere;
  }
  .mesh-details strong { color: #eaf0fc; margin-right: 9px; }
  .mesh-details small { color: #aec6e6; }
  .mesh-details ul { padding-left: 18px; margin: 5px 0 0; }
  .mesh-details li span { margin-right: 9px; }
  .mesh-map {
    border: 1px solid var(--ns-line); border-radius: 25px;
    background: linear-gradient(145deg,var(--mesh-highlight),transparent 40%),var(--ns-room-glass);
    box-shadow: inset 0 1px 0 var(--mesh-highlight),var(--ns-room-shadow);
    backdrop-filter: blur(18px); color: var(--ns-text);
  }
  .mesh-heading { gap: 12px 16px; }
  :host(:not([data-theme="light"])) .mesh-scroll {
    background: radial-gradient(ellipse at 48% 42%,#342b26 0%,#221e1c 76%);
    border-radius: 16px;
  }
  .mesh-count, .mesh-empty, .mesh-legend, .mesh-details small { color: var(--ns-muted); }
  .mesh-details {
    background: var(--ns-room-glass); color: var(--ns-text); border: 1px solid var(--ns-line);
  }
  .mesh-details {
    border-radius: 14px; padding: 14px 16px;
    background: linear-gradient(125deg,var(--mesh-highlight),transparent 55%),var(--mesh-pane);
    box-shadow: inset 0 1px 0 var(--mesh-highlight);
  }
  .mesh-details strong { color: var(--ns-text); }
  .mesh-node { transition: opacity .22s ease; }
  .mesh-node.outside-selection { opacity: .42; }
  .mesh-search { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
  .mesh-search input { max-width:100%; padding:8px 12px; border-radius:10px; border:1px solid var(--ns-line); background:var(--ns-room-glass); color:var(--ns-text); font:inherit; }
  .mesh-search output { color:var(--ns-muted); font-size:12px; }
  .mesh-visibility {
    display:flex; flex-wrap:wrap; align-items:center; gap:8px;
  }
  .mesh-map [data-group] {
    --mesh-group-color:var(--mesh-accent);
  }
  .mesh-map [data-group="WLAN"] { --mesh-group-color:var(--mesh-strong); }
  .mesh-map [data-group="LAN"] { --mesh-group-color:var(--mesh-lan); }
  .mesh-map [data-group="Powerline"] { --mesh-group-color:var(--mesh-powerline); }
  .mesh-visibility button {
    display:inline-flex; align-items:center; gap:6px; min-height:34px;
    cursor:pointer; padding:5px 11px; border:1px solid var(--ns-line); border-radius:11px;
    background:var(--mesh-pane); color:var(--ns-muted); font:inherit; font-size:12px; font-weight:650;
    transition:background .18s ease,border-color .18s ease,color .18s ease;
  }
  .mesh-visibility button ha-icon { --mdc-icon-size:16px; }
  .mesh-visibility button:hover { background:var(--mesh-highlight); color:var(--ns-text); }
  .mesh-visibility button:focus-visible { outline:2px solid var(--mesh-group-color); outline-offset:2px; }
  .mesh-visibility button[aria-pressed="true"] {
    background:linear-gradient(155deg,var(--mesh-highlight),transparent),color-mix(in srgb,var(--mesh-group-color) 12%,transparent);
    color:var(--ns-text); border-color:color-mix(in srgb,var(--mesh-group-color) 46%,transparent);
    box-shadow:inset 0 1px 0 var(--mesh-highlight),0 2px 5px #0002;
  }
  .mesh-visibility button[aria-pressed="true"] ha-icon { color:var(--mesh-group-color); }
  .mesh-node:not(.client) .mesh-device { --tile-tint: var(--mesh-lan); }
  .mesh-node:not(.client).master .mesh-device { --tile-tint: #e2bc73; }
  .mesh-link-tooltip {
    position:absolute; z-index:6; pointer-events:none; display:grid; gap:5px;
    max-width:min(310px,calc(100% - 16px)); box-sizing:border-box; padding:10px 13px;
    border:1px solid var(--ns-line); border-radius:13px;
    background:linear-gradient(145deg,var(--mesh-highlight),transparent),var(--mesh-tooltip-surface);
    backdrop-filter:blur(18px); box-shadow:inset 0 1px 0 var(--mesh-highlight),0 8px 26px #0005;
    color:var(--ns-text); font-size:12px; overflow-wrap:anywhere;
    --mesh-tooltip-surface:rgba(22,25,32,.92);
  }
  .mesh-link-tooltip strong { color:var(--mesh-group-color,var(--ns-text)); font-size:13px; }
  .mesh-link-tooltip span { color:var(--ns-text); font-variant-numeric:tabular-nums; }
  .mesh-link-tooltip small { color:var(--ns-muted); }
  :host([data-theme="light"]) .mesh-link-tooltip { --mesh-tooltip-surface:rgba(246,248,251,.94); }
  .mesh-legend button { appearance:none; cursor:pointer; font:inherit; color:inherit; background:transparent; border:1px solid transparent; border-radius:6px; padding:4px; }
  .mesh-legend button:hover, .mesh-legend button[aria-pressed="true"] { background:var(--ns-room-glass); border-color:currentColor; }
  .mesh-map .mesh-lines line.filter-miss { opacity:.10; }
  .mesh-map .mesh-node.search-miss { opacity:.28; }
  .mesh-map .mesh-node.search-hit { opacity:1; z-index:3; }
  .mesh-node.search-hit .mesh-device { outline:3px solid #f6bf58; outline-offset:3px; }
  .mesh-node.outside-selection:hover, .mesh-node.outside-selection:focus-visible { opacity: 1; }
  :host([data-theme="light"]) .mesh-map {
    --mesh-lan: #007799; --mesh-strong: #217346; --mesh-fair: #936000;
    --mesh-weak: #aa3841; --mesh-unknown: #646873;
    --mesh-powerline: #7650a4; --mesh-accent: #855816;
    --mesh-highlight: rgba(255,255,255,.45); --mesh-pane: rgba(242,246,250,.34);
  }
  :host([data-theme="light"]) .mesh-map .mesh-device {
    --tile-base: #fffdf8;
    --tile-icon: #30423d;
    --tile-dot-edge: #fffdf8;
    box-shadow: 0 2px 7px #382e2329,inset 0 1px 2px #fff;
  }
  :host([data-theme="light"]) .mesh-map .mesh-node.master .mesh-device {
    --tile-base: #f0dfc0;
    --tile-icon: #604519;
    --tile-edge: #ab8753;
  }
  :host([data-theme="light"]) .mesh-map .mesh-node.offline .mesh-device { --tile-icon: #656d68; }
  :host([data-theme="light"]) .mesh-map .mesh-node strong { text-shadow:none; }
  :host([data-theme="light"]) .mesh-details {
    background:linear-gradient(145deg,#fffdf9,#f4f1eb); border-color:#c5bfb3;
  }
  @keyframes mesh-link-in {
    0% { opacity: 0; filter: drop-shadow(0 0 8px #80dfff); }
    45% { opacity: 1; filter: drop-shadow(0 0 8px #80dfff); }
  }
  @keyframes mesh-link-out { to { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) {
    .mesh-map *, .mesh-map .leaving { animation: none !important; transition: none !important; }
    .mesh-map .leaving { visibility: hidden; }
  }
  @media (max-width: 800px) {
    .panel-navigation { grid-template-columns: repeat(7, minmax(0, 1fr)); }
  }
`;

const SVG = "http://www.w3.org/2000/svg";
const HANDOVER_DURATION = 3000;
const LAYOUT_DURATION = 460;
const radioPatterns = { "2,4 GHz": "1 6", "5 GHz": "13 6", "6 GHz": "9 4 3 4" };
const mixedRadioPattern = "13 5 1 5";
const visibilityGroups = {
  mesh: ["Mesh-Knoten", "mdi:access-point-network"],
  WLAN: ["WLAN", "mdi:wifi"],
  LAN: ["LAN", "mdi:ethernet"],
  Powerline: ["Powerline", "mdi:power-plug-outline"],
};
const CENTER = 50;
const linkKey = (link) => JSON.stringify([link.source, link.target, link.medium]);

function linkRateLabels(link, source, target) {
  return Object.entries(link.radios ?? { "": link.rates ?? {} }).map(([band, rates]) => {
    const directions = [["→", source], ["←", target]].flatMap(([arrow, id]) => {
      const current = rates[id];
      const hasCurrent = Number.isFinite(current) && current > 0;
      const rate = hasCurrent ? current : link.max_rates?.[id];
      return Number.isFinite(rate) && rate > 0
        ? [`${arrow} ${hasCurrent ? "" : "max. "}${rate.toLocaleString(panelLocale)} Mbit/s`] : [];
    });
    return directions.length ? [band, ...directions].filter(Boolean).join(" · ") : "";
  }).filter(Boolean);
}

function macKey(value) {
  const key = String(value ?? "").trim().replace(/[:.\-]/g, "").toLowerCase();
  return /^[\da-f]{12}$/.test(key) && key !== "000000000000" ? key : null;
}

function meshNames(nodes, entities) {
  const names = new Map();
  for (const { attributes } of entities) {
    const mac = macKey(attributes.mac_address);
    const name = [attributes.hostname, attributes.friendly_name]
      .map((value) => String(value ?? "").trim())
      .find((value) => value && !macKey(value) && value !== attributes.ip_address);
    if (!mac || !name) continue;
    names.set(mac, !names.has(mac) || names.get(mac) === name ? name : null);
  }
  return nodes.map((node) => {
    const name = names.get(macKey(node.id));
    return name && (!node.name?.trim() || macKey(node.name)) ? { ...node, name } : node;
  });
}

function quality(link) {
  if (link.unreported) return "unreported";
  if (link.medium === "Powerline") return "powerline";
  if (link.medium === "LAN") return "lan";
  if (link.medium !== "WLAN" || !Number.isFinite(link.signal)) return "unknown";
  if (link.signal >= -62) return "strong";
  return link.signal >= -75 ? "fair" : "weak";
}

function pathToMaster(selected, nodes, links) {
  const masters = new Set(nodes.filter((node) => node.master).map((node) => node.id));
  const clients = new Set(nodes.filter((node) => node.client).map((node) => node.id));
  // A Powerline adapter may appear as a client while carrying the mesh backhaul.
  const powerlineEndpoints = new Set(links.filter((link) => link.medium === "Powerline" && !link.unreported)
    .flatMap(({ source, target }) => [source, target]));
  const visited = new Set([selected]);
  const queue = [{ id: selected, path: [] }];
  for (const { id, path } of queue) {
    if (masters.has(id)) return new Set(path);
    for (const link of links) {
      if (link.unreported) continue;
      const neighbor = link.source === id ? link.target : link.target === id ? link.source : null;
      if (neighbor === null || visited.has(neighbor)) continue;
      const wired = link.medium === "LAN" || link.medium === "Powerline";
      if (clients.has(neighbor) && !(wired && powerlineEndpoints.has(neighbor))) continue;
      if (id !== selected && clients.has(id) && !wired) continue;
      visited.add(neighbor);
      queue.push({ id: neighbor, path: [...path, linkKey(link)] });
    }
  }
  return new Set();
}

function displayLinks(nodes, reported) {
  const master = nodes.find((node) => node.master);
  if (!master) return reported;
  const meshIds = new Set(nodes.filter((node) => !node.client).map(({ id }) => id));
  const hasBackhaul = new Set(reported
    .filter(({ source, target }) => meshIds.has(source) && meshIds.has(target))
    .flatMap(({ source, target }) => [source, target]));
  // Indicate missing telemetry without asserting a direct physical connection.
  const links = [...reported];
  for (const node of nodes) {
    if (!node.online || node.client || node.master || hasBackhaul.has(node.id)) continue;
    if (pathToMaster(node.id, nodes, reported).size) continue;
    links.push({ source: master.id, target: node.id, medium: "", unreported: true });
  }
  return links;
}

export class NodarionMeshMap {
  constructor(container) {
    this.container = container;
    this.nodes = new Map();
    this.lines = new Map();
    this.positions = new Map();
    this.selected = null;
    this.visibleGroups = new Set(Object.keys(visibilityGroups));
    container.innerHTML = `
      <section class="mesh-map">
        <div class="mesh-heading">
          <div><h2>${t("Mesh-Karte")}</h2><p class="mesh-count"></p></div>
          <div class="mesh-search"><input type="search" aria-label="${panelLocale === "de" ? "Geräte suchen" : "Search devices"}" placeholder="${panelLocale === "de" ? "Geräte suchen …" : "Search devices …"}"><output aria-live="polite"></output></div>
          <div class="mesh-visibility" role="group" aria-label="${panelLocale === "de" ? "Sichtbare Geräte" : "Visible devices"}">
            ${Object.entries(visibilityGroups).map(([group, [label, icon]]) =>
              `<button type="button" data-group="${group}" aria-pressed="true"><ha-icon icon="${icon}" aria-hidden="true"></ha-icon>${t(label)}</button>`).join("")}
          </div>
          <small>${panelLocale === "de" ? "Strg + Mausrad zum Zoomen" : "Ctrl + scroll to zoom"}</small>
          <span class="mesh-status"><i></i><span></span></span>
        </div>
        <p class="mesh-empty" hidden></p>
        <p class="mesh-empty mesh-filter-empty" hidden>${t("Keine Geräte eingeblendet.")}</p>
        <div class="mesh-scroll">
          <div class="mesh-canvas"><div class="mesh-stage">
            <svg class="mesh-lines" width="100%" height="100%" aria-hidden="true"></svg>
          </div></div>
        </div>
        <div class="mesh-legend">
          ${Object.entries(radioPatterns).map(([band, pattern]) => `<span class="radio-sample"><svg aria-hidden="true" width="38" height="8"><line x1="2" x2="36" y1="4" y2="4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="${pattern}"/></svg>${band}</span>`).join("")}
          <span class="lan">LAN</span><span class="powerline">Powerline</span><span class="strong">${t("Stark")}</span>
          <span class="fair">${t("Mittel")}</span><span class="weak">${t("Schwach")}</span>
          <span class="unknown">${t("Signal unbekannt")}</span>
          <span class="unreported">${t("Uplink nicht gemeldet")}</span>
        </div>
        <div class="mesh-details"></div>
        <div class="mesh-link-tooltip" role="tooltip" hidden></div>
      </section>`;
    this.stage = container.querySelector(".mesh-stage");
    this.legendFilters = new Set();
    const legend = container.querySelector(".mesh-legend");
    for (const sample of [...legend.children]) {
      const value = sample.classList.contains("radio-sample") ? sample.textContent.trim() : sample.className;
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-pressed", "false");
      sample.replaceWith(button);
      button.append(sample);
      button.addEventListener("click", () => {
        if (this.legendFilters.has(value)) this.legendFilters.delete(value);
        else this.legendFilters.add(value);
        button.setAttribute("aria-pressed", String(this.legendFilters.has(value)));
        this.markSearchResults();
      });
    }
    this.search = container.querySelector(".mesh-search input");
    this.searchCount = container.querySelector(".mesh-search output");
    this.search.addEventListener("input", () => this.markSearchResults());
    for (const button of container.querySelectorAll(".mesh-visibility button")) {
      button.addEventListener("click", () => {
        const group = button.dataset.group;
        if (this.visibleGroups.has(group)) this.visibleGroups.delete(group);
        else this.visibleGroups.add(group);
        button.setAttribute("aria-pressed", String(this.visibleGroups.has(group)));
        this.applyVisibility();
      });
    }
    this.svg = container.querySelector("svg");
    this.zoom = 1;
    this.manualPositions = new Map();
    this.clientParents = new Map();
    this.handovers = new Map();
    this.viewport = container.querySelector(".mesh-scroll");
    this.tooltip = container.querySelector(".mesh-link-tooltip");
    this.viewport.addEventListener("pointermove", (event) => this.hoverLink(event));
    for (const type of ["pointerleave", "pointerdown", "scroll", "wheel"]) {
      this.viewport.addEventListener(type, () => this.hideLinkTooltip(), { passive: true });
    }
    this.resizeObserver = new ResizeObserver(() => this.fitGraph());
    this.resizeObserver.observe(this.viewport);
    this.viewport.addEventListener("wheel", (event) => {
      if (!event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      const before = this.stage.getBoundingClientRect();
      if (!before.width || !before.height) return;
      const x = (event.clientX - before.left) / before.width;
      const y = (event.clientY - before.top) / before.height;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? this.viewport.clientHeight : 1;
      this.zoom = Math.min(12, Math.max(1, this.zoom * Math.exp(-event.deltaY * unit * .002)));
      this.fitGraph();
      const after = this.stage.getBoundingClientRect();
      this.viewport.scrollBy(after.left + x * after.width - event.clientX, after.top + y * after.height - event.clientY);
    }, { passive: false });
    this.enableMousePan();
    this.stage.addEventListener("click", (event) => {
      const button = event.target.closest(".mesh-node");
      if (!button) return;
      this.selected = this.selected === button.dataset.node ? null : button.dataset.node;
      this.renderSelection();
    });
  }

  hideLinkTooltip() {
    if (this.hoveredLink) this.lines.get(linkKey(this.hoveredLink))?.classList.remove("is-hovered");
    this.tooltip.hidden = true;
    this.hoveredLink = null;
  }

  hoverLink(event) {
    if (event.pointerType === "touch" || event.buttons || event.target.closest(".mesh-node")) {
      this.hideLinkTooltip();
      return;
    }
    const { left, top, width, height } = this.stage.getBoundingClientRect();
    const x = event.clientX - left;
    const y = event.clientY - top;
    let nearest = null;
    let distance = 8;
    for (const link of this.visibleLinks ?? []) {
      const source = this.drawnPositions?.get(link.source);
      const target = this.drawnPositions?.get(link.target);
      if (link.unreported || !source || !target) continue;
      const sx = source.x * width / 100;
      const sy = source.y * height / 100;
      const dx = (target.x - source.x) * width / 100;
      const dy = (target.y - source.y) * height / 100;
      const lengthSquared = dx * dx + dy * dy;
      if (!lengthSquared) continue;
      const projection = Math.max(0, Math.min(1, ((x - sx) * dx + (y - sy) * dy) / lengthSquared));
      const offset = Math.hypot(x - sx - projection * dx, y - sy - projection * dy);
      if (offset >= distance) continue;
      distance = offset;
      nearest = link;
    }
    if (!nearest) {
      this.hideLinkTooltip();
      return;
    }
    if (this.hoveredLink !== nearest) {
      this.hideLinkTooltip();
      this.hoveredLink = nearest;
      this.lines.get(linkKey(nearest))?.classList.add("is-hovered");
      const { source, target, medium } = nearest;
      const name = (id) => this.topology.nodes.find((node) => node.id === id)?.name ?? id;
      const rates = linkRateLabels(nearest, source, target);
      if (medium) this.tooltip.dataset.group = medium;
      else delete this.tooltip.dataset.group;
      this.tooltip.innerHTML = `<strong>${esc(medium || t("Verbindungstyp unbekannt"))}</strong>
        <small>${esc(name(source))} ↔ ${esc(name(target))}</small>
        ${rates.length ? rates.map((rate) => `<span>${esc(rate)}</span>`).join("")
          : `<small>${t("Keine Linkrate gemeldet")}</small>`}`;
      this.tooltip.hidden = false;
    }
    const bounds = this.tooltip.parentElement.getBoundingClientRect();
    const mouseX = event.clientX - bounds.left;
    const mouseY = event.clientY - bounds.top;
    const maxX = bounds.width - this.tooltip.offsetWidth - 8;
    const maxY = bounds.height - this.tooltip.offsetHeight - 8;
    this.tooltip.style.left = `${Math.max(8, Math.min(mouseX + 14, maxX))}px`;
    this.tooltip.style.top = `${Math.max(8, mouseY + 16 <= maxY ? mouseY + 16 : mouseY - this.tooltip.offsetHeight - 12)}px`;
  }

  enableMousePan() {
    const viewport = this.viewport;
    let press = null;
    let dragged = false;
    viewport.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      dragged = false;
      const node = event.target.closest(".mesh-node");
      if (!node && (!viewport.classList.contains("can-pan") || event.target === viewport)) return;
      const offset = this.manualPositions.get(node?.dataset.node) ?? { x: 0, y: 0 };
      press = {
        id: event.pointerId, node: node?.dataset.node, offset,
        nodeBounds: node?.getBoundingClientRect(),
        x: event.clientX,
        y: event.clientY,
        left: viewport.scrollLeft,
        top: viewport.scrollTop,
      };
    });
    viewport.addEventListener("pointermove", (event) => {
      if (press?.id !== event.pointerId || !(event.buttons & 1)) return;
      const dx = event.clientX - press.x;
      const dy = event.clientY - press.y;
      if (!dragged) {
        if (Math.hypot(dx, dy) < 5) return;
        dragged = true;
        viewport.setPointerCapture(event.pointerId);
        viewport.classList.add("is-panning");
      }
      if (press.node && this.positions.has(press.node)) {
        const bounds = this.stage.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const visible = viewport.getBoundingClientRect();
        const node = press.nodeBounds;
        const clampedX = Math.max(visible.left - node.left, Math.min(visible.right - node.right, dx));
        const clampedY = Math.max(visible.top - node.top, Math.min(visible.bottom - node.bottom, dy));
        this.manualPositions.set(press.node, {
          x: press.offset.x + 100 * clampedX / bounds.width,
          y: press.offset.y + 100 * clampedY / bounds.height,
        });
        this.moveGraph(this.topology.links, true);
        return;
      }
      viewport.scrollLeft = press.left - dx;
      viewport.scrollTop = press.top - dy;
    });
    const end = (event) => {
      if (press?.id !== event.pointerId) return;
      press = null;
      viewport.classList.remove("is-panning");
    };
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      viewport.addEventListener(type, end);
    }
    viewport.addEventListener("pointerleave", (event) => {
      if (!dragged) end(event);
    });
    viewport.addEventListener("click", (event) => {
      if (dragged && event.detail && event.pointerType === "mouse") {
        event.stopPropagation();
      }
    }, true);
  }

  update(topology, connection, entities = []) {
    const nodes = meshNames(topology?.nodes ?? [], entities);
    const signature = JSON.stringify([nodes, topology?.links, topology?.fresh, connection?.configured]);
    if (signature === this.signature) return;
    this.signature = signature;
    const links = displayLinks(nodes, topology?.links ?? []);
    this.topology = { nodes, links };
    const clientCount = nodes.filter((node) => node.client).length;
    this.container.querySelector(".mesh-count").textContent =
      `${nodes.length - clientCount} ${t("Mesh-Knoten")} · ${clientCount} ${t("Endgeräte")}`;
    const status = this.container.querySelector(".mesh-status");
    status.classList.toggle("fresh", topology?.fresh === true);
    status.lastElementChild.textContent = topology?.fresh ? "LIVE" : t("Zuletzt gemeldete Topologie");
    status.hidden = !nodes.length;
    const empty = this.container.querySelector(".mesh-empty");
    empty.hidden = Boolean(nodes.length);
    empty.textContent = topology?.fresh ? t("Keine Mesh-Knoten gemeldet")
      : connection?.configured ? t("Warte auf FRITZ!Box-Topologiedaten.")
        : t("FRITZ!Box-Verbindung in Nodarion einrichten.");
    const ids = new Set(nodes.map((node) => node.id));
    if (!ids.has(this.selected)) this.selected = null;
    for (const [id, button] of this.nodes) {
      if (ids.has(id)) continue;
      this.removeWithFade(button);
      this.nodes.delete(id);
      this.positions.delete(id);
      this.manualPositions.delete(id);
      this.handovers.delete(id);
    }
    const bands = new Map();
    this.media = new Map();
    for (const link of links) {
      for (const id of [link.source, link.target]) {
        if (!this.media.has(id)) this.media.set(id, new Set());
        if (link.medium) this.media.get(id).add(link.medium);
        if (!bands.has(id)) bands.set(id, new Set());
        for (const band of Object.keys(link.radios ?? {})) if (band) bands.get(id).add(band);
      }
    }
    for (const node of [...nodes].sort((a, b) => Number(b.master) - Number(a.master))) {
      this.updateNode(node, [...(bands.get(node.id) ?? [])].sort().join(" / "));
    }
    const rings = Math.max(1, ...[...this.positions.values()]
      .filter(({ slot }) => slot !== undefined)
      .map(({ slot }) => Math.floor(slot / 8) + 1));
    this.backhaul = new Set();
    for (const node of nodes) {
      if (node.master || node.client) continue;
      for (const key of pathToMaster(node.id, nodes, links)) this.backhaul.add(key);
    }
    const parents = this.positionClients(nodes, links);
    for (const [id, parent] of parents) {
      const previous = this.clientParents.get(id);
      if (topology?.fresh && previous?.reported && parent.reported && previous.id !== parent.id) {
        this.handovers.set(id, { key: parent.key, deadline: performance.now() + HANDOVER_DURATION });
      } else if (this.handovers.get(id)?.key !== parent.key) {
        this.handovers.delete(id);
      }
    }
    this.clientParents = parents;
    this.stage.style.setProperty("--rings", rings);
    this.coordinates = (point) => ({
      x: CENTER + point.x * (clientCount ? 30 : 34) / rings,
      y: CENTER + point.y * (clientCount ? 28 : 30) / rings,
    });
    for (const [id, point] of this.positions) {
      this.nodes.get(id)?.classList.toggle("label-left", point.x < 0);
    }
    this.updateLinks(links);
    this.moveGraph(links);
    this.applyVisibility();
  }

  applyVisibility() {
    if (!this.topology) return;
    this.hideLinkTooltip();
    const { nodes, links } = this.topology;
    const clientIds = new Set(nodes.filter(({ client }) => client).map(({ id }) => id));
    const visibleIds = new Set();
    for (const { id, client } of nodes) {
      const media = this.media.get(id);
      const groups = !client ? ["mesh"] : media?.has("Powerline") ? ["Powerline"] : (media ?? []);
      const visible = [...groups].some((group) => this.visibleGroups.has(group));
      this.nodes.get(id).hidden = !visible;
      if (visible) visibleIds.add(id);
    }
    this.visibleLinks = links.filter(({ source, target, medium }) =>
      visibleIds.has(source) && visibleIds.has(target)
      && (this.visibleGroups.has(medium)
        || (medium !== "Powerline" && !clientIds.has(source) && !clientIds.has(target))));
    const visibleKeys = new Set(this.visibleLinks.map(linkKey));
    for (const [key, line] of this.lines) {
      line.toggleAttribute("hidden", !visibleKeys.has(key));
    }
    if (!visibleIds.has(this.selected)) this.selected = null;
    this.container.querySelector(".mesh-filter-empty").hidden = !nodes.length || Boolean(visibleIds.size);
    for (const selector of [".mesh-scroll", ".mesh-legend", ".mesh-details"]) {
      this.container.querySelector(selector).hidden = !visibleIds.size;
    }
    this.fitGraph();
    this.renderSelection();
  }

  fitGraph() {
    const viewport = this.viewport;
    if (!this.coordinates || !viewport.clientWidth) return;
    const points = [...this.positions].filter(([id]) => !this.nodes.get(id).hidden)
      .map(([id, point]) => this.graphPoint(id, point));
    if (!points.length) return;
    const xs = points.map(({ x }) => x * this.stage.offsetWidth / 100);
    const ys = points.map(({ y }) => y * this.stage.offsetHeight / 100);
    const left = Math.min(...xs) - 155;
    const top = Math.min(...ys) - 46;
    const width = Math.max(...xs) + 155 - left;
    const height = Math.max(...ys) + 72 - top;
    const scale = Math.min(1, viewport.clientWidth / width, viewport.clientHeight / height) * this.zoom;
    this.stage.style.setProperty("--node-compensation", 1 / scale);
    const canvas = this.stage.parentElement;
    const w = this.zoom === 1 ? viewport.clientWidth : Math.max(viewport.clientWidth, Math.ceil(width * scale));
    const h = this.zoom === 1 ? viewport.clientHeight : Math.max(viewport.clientHeight, Math.ceil(height * scale));
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    viewport.classList.toggle("can-pan", this.zoom > 1 &&
      (w > viewport.clientWidth || h > viewport.clientHeight));
    const x = (w - width * scale) / 2 - left * scale;
    const y = (h - height * scale) / 2 - top * scale;
    this.stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    this.placeLabels();
  }

  positionClients(nodes, links) {
    const clients = new Set(nodes.filter((node) => node.client).map(({ id }) => id));
    const parents = new Map();
    for (const link of links) {
      const client = clients.has(link.source) ? link.source : link.target;
      if (!clients.has(client)) continue;
      if (!parents.has(client) || (link.signal ?? -Infinity) > (parents.get(client).signal ?? -Infinity)) {
        parents.set(client, {
          id: link.source === client ? link.target : link.source,
          signal: link.signal,
          reported: !link.unreported,
          key: linkKey(link),
        });
      }
    }
    const groups = new Map();
    for (const [client, parent] of parents) {
      if (!groups.has(parent.id)) groups.set(parent.id, []);
      groups.get(parent.id).push(client);
    }
    const horizontal = [...this.positions.values()]
      .filter(({ slot }) => slot !== undefined)
      .every(({ slot }) => slot < 2);
    const verticalRadius = horizontal ? .84 : .48;
    const backbone = links.filter(({ source, target }) => !clients.has(source) && !clients.has(target))
      .map(({ source, target }) => [this.positions.get(source), this.positions.get(target)]);
    const width = horizontal ? 1440 : 1280;
    const height = horizontal ? 620 : 720;
    // Elliptical clearance encloses the icon and label together.
    const clearance = (point) => {
      let nearest = Infinity;
      for (const [a, b] of backbone) {
        const dx = (b.x - a.x) * .30 * width / 106;
        const dy = (b.y - a.y) * .28 * height / 88;
        const px = (point.x - a.x) * .30 * width / 106;
        const py = (point.y - a.y) * .28 * height / 88;
        const along = Math.min(1, Math.max(0, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
        nearest = Math.min(nearest, Math.hypot(px - along * dx, py - along * dy));
      }
      return nearest;
    };
    for (const [parent, members] of groups) {
      const anchor = this.positions.get(parent);
      const ordered = [...members].sort();
      const density = Math.max(.70, Math.min(1.40, Math.sqrt(ordered.length / 11)));
      const ringCount = Math.ceil((Math.sqrt(1 + 8 * ordered.length / 9) - 1) / 2);
      let offset = 0;
      for (let ring = 1; offset < ordered.length; ring++) {
        const size = Math.min(9 * ring, ordered.length - offset);
        const radius = density * ring / ringCount;
        for (let index = 0; index < size; index++) {
          const angle = -Math.PI / 2 + (index + (ring - 1) / 2) * 2 * Math.PI / size;
          const candidate = (theta) => ({
            x: anchor.x + Math.cos(theta) * .43 * radius,
            y: anchor.y + Math.sin(theta) * verticalRadius * radius,
          });
          let point = candidate(angle);
          if (clearance(point) < 1) {
            for (const shift of [-.38, .38]) {
              const alternative = candidate(angle + shift * 2 * Math.PI / size);
              if (clearance(alternative) > clearance(point)) point = alternative;
            }
          }
          this.positions.set(ordered[offset + index], point);
        }
        offset += size;
      }
    }
    // Keep the access points fixed while opening small gaps between client icons.
    const laidOut = [...this.positions].sort(([a], [b]) => a.localeCompare(b));
    const unitX = width * .30;
    const unitY = height * .28;
    const minimumGap = 44;
    for (let pass = 0; pass < 6; pass++) {
      for (const [index, [id, point]] of laidOut.entries()) {
        for (let next = index + 1; next < laidOut.length; next++) {
          const [otherId, other] = laidOut[next];
          const movable = clients.has(id);
          const otherMovable = clients.has(otherId);
          if (!movable && !otherMovable) continue;
          const dx = (other.x - point.x) * unitX;
          const dy = (other.y - point.y) * unitY;
          const distance = Math.hypot(dx, dy);
          if (distance >= minimumGap) continue;
          const push = (minimumGap - distance) * (movable && otherMovable ? .5 : 1);
          const x = push * (distance ? dx / distance : 1) / unitX;
          const y = push * (distance ? dy / distance : 0) / unitY;
          if (movable) { point.x -= x; point.y -= y; }
          if (otherMovable) { other.x += x; other.y += y; }
        }
      }
    }
    // Size the canvas against the node labels. A pair only needs clearance
    // along one axis, so a wide screen also has room to breathe vertically.
    let scale = 1;
    for (const client of clients) scale = Math.max(scale, 1 / Math.max(.001, clearance(this.positions.get(client))));
    const points = [...this.positions.values()];
    for (const [index, point] of points.entries()) {
      for (let next = index + 1; next < points.length; next++) {
        const other = points[next];
        const separation = Math.max(
          Math.abs(point.x - other.x) * .30 * width / 122,
          Math.abs(point.y - other.y) * .28 * height / 64,
        );
        if (separation > 0) scale = Math.max(scale, 1 / separation);
      }
    }
    // Keep near-collisions from shrinking the entire fitted overview.
    scale = Math.min(scale, 1.5);
    this.stage.style.setProperty("--stage-width", `${clients.size ? Math.ceil(width * scale) : 310}px`);
    this.stage.style.setProperty("--stage-height", `${clients.size ? Math.ceil(height * scale) : 300}px`);
    return parents;
  }

  updateNode(node, band) {
    let button = this.nodes.get(node.id);
    if (!button) {
      if (!node.client) {
        const taken = new Set([...this.positions.values()].map(({ slot }) => slot));
        let slot = node.master && !taken.has(-1) ? -1 : 0;
        while (taken.has(slot)) slot++;
        const angles = [0, 4, 2, 6, 1, 5, 3, 7];
        const angle = angles[slot % 8] * Math.PI / 4;
        const radius = slot < 0 ? 0 : 1 + Math.floor(slot / 8);
        this.positions.set(node.id, {
          x: slot < 0 ? 0 : Math.cos(angle) * radius,
          y: slot < 0 ? 0 : Math.sin(angle) * radius + (slot === 0 ? -.24 : slot === 1 ? .24 : 0),
          slot,
        });
      }
      button = document.createElement("button");
      button.type = "button";
      button.className = "mesh-node";
      button.dataset.node = node.id;
      button.innerHTML = `<span class="mesh-device" aria-hidden="true"><ha-icon></ha-icon><i></i></span><strong></strong>`;
      this.stage.append(button);
      this.nodes.set(node.id, button);
    }
    button.classList.toggle("master", node.master);
    button.classList.toggle("client", Boolean(node.client));
    const media = [...(this.media.get(node.id) ?? [])].sort();
    const group = node.client ? (media.includes("Powerline") ? "Powerline" : media[0]) : "mesh";
    if (group) button.dataset.group = group;
    else delete button.dataset.group;
    const icon = node.client
      ? deviceIcon({ attributes: { hostname: node.name, connection_type: group } })
      : node.master ? "mdi:router-wireless" : "mdi:access-point";
    button.querySelector("ha-icon").setAttribute("icon", icon);
    const online = node.online ? t("Online") : t("Offline");
    button.classList.toggle("offline", !node.online);
    button.lastElementChild.textContent = node.name;
    button.title = [node.name, online, media.join(" / "), band].filter(Boolean).join(" · ");
    button.setAttribute("aria-label", button.title);
  }

  updateLinks(links) {
    const keys = new Set(links.map(linkKey));
    for (const [key, line] of this.lines) {
      if (keys.has(key)) continue;
      this.removeWithFade(line);
      this.lines.delete(key);
    }
    for (const link of links) {
      if (!this.positions.has(link.source) || !this.positions.has(link.target)) continue;
      const key = linkKey(link);
      let line = this.lines.get(key);
      if (!line) {
        line = document.createElementNS(SVG, "line");
        this.svg.append(line);
        this.lines.set(key, line);
      }
      line.dataset.quality = quality(link);
      const bands = Object.keys(link.radios ?? {}).filter(Boolean);
      line.style.strokeDasharray = link.medium !== "WLAN" ? ""
        : bands.length > 1 ? mixedRadioPattern : radioPatterns[bands[0]] ?? "";
      line.classList.toggle("backhaul", this.backhaul.has(key) || (!link.unreported
        && this.positions.get(link.source).slot !== undefined && this.positions.get(link.target).slot !== undefined));
      if (line.classList.contains("backhaul")) this.svg.append(line);
    }
  }

  graphPoint(id, point) {
    const { x, y } = this.coordinates(point);
    const offset = this.manualPositions.get(id);
    return offset ? { x: x + offset.x, y: y + offset.y } : { x, y };
  }

  placeLabels() {
    const nodes = [...this.nodes.values()].filter((node) => !node.hidden)
      .sort((a, b) => Number(a.classList.contains("client")) - Number(b.classList.contains("client")));
    const occupied = nodes.map((node) => node.getBoundingClientRect());
    const bounds = this.stage.parentElement.getBoundingClientRect();
    for (const [index, node] of nodes.entries()) {
      const label = node.lastElementChild;
      const anchor = occupied[index];
      const { width, height } = label.getBoundingClientRect();
      let placement = null;
      const direction = node.classList.contains("label-left") ? -1 : 1;
      for (const dy of [0, -12, 12, -24, 24]) {
        for (const side of [direction, -direction]) {
          const left = side > 0 ? anchor.right + 8 : anchor.left - width - 8;
          const top = anchor.top + (anchor.height - height) / 2 + dy;
          const rect = { left, top, right: left + width, bottom: top + height };
          if (rect.left < bounds.left + 4 || rect.right > bounds.right - 4
            || rect.top < bounds.top + 4 || rect.bottom > bounds.bottom - 4) continue;
          if (occupied.some((other) => rect.left < other.right + 3 && rect.right > other.left - 3
            && rect.top < other.bottom + 3 && rect.bottom > other.top - 3)) continue;
          placement = { rect, side, dy };
          break;
        }
        if (placement) break;
      }
      label.style.visibility = placement ? "" : "hidden";
      if (!placement) continue;
      label.style.left = placement.side > 0 ? "calc(100% + 8px)" : "auto";
      label.style.right = placement.side < 0 ? "calc(100% + 8px)" : "auto";
      label.style.top = `calc(50% + ${placement.dy}px)`;
      occupied.push(placement.rect);
    }
  }

  moveGraph(links, immediate = false) {
    cancelAnimationFrame(this.frame);
    const start = this.drawnPositions ?? new Map();
    const end = new Map([...this.positions].map(([id, point]) => [id, this.graphPoint(id, point)]));
    const edges = links.map((link) => [link, this.lines.get(linkKey(link))]);
    const started = performance.now();
    const animate = !immediate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate) this.handovers.clear();
    const activeKeys = new Set([...this.handovers.values()].map(({ key }) => key));
    for (const [key, line] of this.lines) line.classList.toggle("is-handover", activeKeys.has(key));
    const draw = (time) => {
      let moving = false;
      this.drawnPositions = new Map();
      for (const [id, target] of end) {
        const origin = start.get(id) ?? target;
        const handover = this.handovers.get(id);
        const duration = handover ? Math.max(1, handover.deadline - started) : LAYOUT_DURATION;
        const fraction = animate ? Math.min(1, Math.max(0, (time - started) / duration)) : 1;
        const progress = handover ? fraction ** 2 * (3 - 2 * fraction) : 1 - (1 - fraction) ** 3;
        const dx = target.x - origin.x;
        const dy = target.y - origin.y;
        const arc = handover ? .10 * Math.sin(Math.PI * progress) : 0;
        const x = origin.x + dx * progress - dy * arc;
        const y = origin.y + dy * progress + dx * arc;
        this.drawnPositions.set(id, { x, y });
        const button = this.nodes.get(id);
        button.classList.toggle("is-handover", Boolean(handover) && fraction < 1);
        if (handover && fraction === 1) {
          this.handovers.delete(id);
          this.lines.get(handover.key)?.classList.remove("is-handover");
        }
        if (fraction < 1 && (handover || dx || dy)) moving = true;
        button.style.left = `${x}%`;
        button.style.top = `${y}%`;
      }
      for (const [link, line] of edges) {
        const source = this.drawnPositions.get(link.source);
        const target = this.drawnPositions.get(link.target);
        if (!line || !source || !target) continue;
        line.setAttribute("x1", `${source.x}%`);
        line.setAttribute("y1", `${source.y}%`);
        line.setAttribute("x2", `${target.x}%`);
        line.setAttribute("y2", `${target.y}%`);
      }
      if (moving && this.stage.isConnected) this.frame = requestAnimationFrame(draw);
      else this.placeLabels();
    };
    draw(started);
  }

  removeWithFade(element) {
    element.classList.add("leaving");
    element.setAttribute("aria-hidden", "true");
    if (element instanceof HTMLButtonElement) element.disabled = true;
    window.setTimeout(() => element.remove(), 420);
  }

  markSearchResults() {
    const query = this.search.value.trim().toLowerCase();
    const types = [];
    const levels = [];
    for (const value of this.legendFilters) {
      if (["strong", "fair", "weak", "unknown"].includes(value)) levels.push(value);
      else types.push(value);
    }
    const filtering = Boolean(query || types.length || levels.length);
    const names = new Set((this.topology?.nodes ?? []).filter(node =>
      !query || [node.name, node.id].some(value => String(value ?? "").toLowerCase().includes(query))
    ).map(node => node.id));
    const connected = new Set();
    for (const link of this.visibleLinks ?? []) {
      const level = quality(link);
      const matchesType = !types.length || types.some(type =>
        type === level || Object.hasOwn(link.radios ?? {}, type));
      const matchesLevel = !levels.length || (link.medium === "WLAN" && levels.includes(level));
      const match = matchesType && matchesLevel && (names.has(link.source) || names.has(link.target));
      this.lines.get(linkKey(link))?.classList.toggle("filter-miss", filtering && !match);
      if (match) { connected.add(link.source); connected.add(link.target); }
    }
    let count = 0;
    for (const node of this.topology?.nodes ?? []) {
      const button = this.nodes.get(node.id);
      const match = !button.hidden && filtering && names.has(node.id) && (!this.legendFilters.size || connected.has(node.id));
      button.classList.toggle("search-hit", match);
      button.classList.toggle("search-miss", filtering && !match);
      if (match) count++;
    }
    this.searchCount.textContent = filtering
      ? `${count} ${panelLocale === "de" ? "Treffer" : count === 1 ? "match" : "matches"}` : "";
  }

  renderSelection() {
    this.markSearchResults();
    const { nodes, links } = this.topology;
    const node = nodes.find(({ id }) => id === this.selected);
    const path = node ? pathToMaster(node.id, nodes, links) : new Set();
    const hasMasterPath = path.size > 0;
    const visible = new Set([this.selected]);
    for (const link of links) {
      if (link.unreported) continue;
      const key = linkKey(link);
      if (link.source === this.selected || link.target === this.selected) path.add(key);
      if (path.has(key)) { visible.add(link.source); visible.add(link.target); }
    }
    this.stage.classList.toggle("has-path", path.size > 0);
    for (const [key, line] of this.lines) line.classList.toggle("on-path", path.has(key));
    for (const [id, button] of this.nodes) {
      button.setAttribute("aria-pressed", id === this.selected);
      button.classList.toggle("outside-selection", Boolean(node) && !visible.has(id));
    }
    const details = this.container.querySelector(".mesh-details");
    if (!node) {
      details.textContent = t("Ein Gerät für Verbindungsdetails auswählen.");
      return;
    }
    const neighbors = links.filter(({ source, target }) => source === node.id || target === node.id);
    details.innerHTML = `
      <div><strong>${esc(node.name)}</strong><small>${node.master ? t("Mesh-Master") : node.online ? t("Online") : t("Offline")}</small></div>
      ${macKey(node.id) && !macKey(node.name) ? `<div><small>${t("MAC-Adresse")} ${esc(node.id)}</small></div>` : ""}
      ${hasMasterPath ? `<small>${t("Weg zum Mesh-Master")}</small>` : ""}
      <ul>${neighbors.length ? neighbors.map((link) => {
        const neighbor = nodes.find(({ id }) => id === (node.id === link.source ? link.target : link.source));
        const signal = Number.isFinite(link.signal) ? ` · ${link.signal} dBm` : "";
        const medium = link.unreported ? t("Uplink nicht gemeldet") : link.medium || t("Verbindungstyp unbekannt");
        const rates = linkRateLabels(link, node.id, neighbor?.id).join(" / ");
        return `<li><span>${link.unreported ? "" : esc(neighbor?.name)}</span><small>${esc(medium)}${rates ? " · " + esc(rates) : ""}${signal}</small></li>`;
      }).join("") : `<li>${t("Kein aktiver Mesh-Link gemeldet")}</li>`}</ul>`;
  }
}
