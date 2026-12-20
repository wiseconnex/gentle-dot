#!/usr/bin/env node
// Renders the wise dots icons with Playwright's Chromium (mark source: docs/brand/isotipo.svg):
//   src-tauri/icons/tray/<glyph>.png, <glyph>@2x.png  menu bar template images, 18 and 36 px
//   src-tauri/icons/tray/linux/<glyph>.png             Linux tray glyphs, 32 px, for light and dark panels
//   src-tauri/icons/source.png                         1024 px app icon master (gold mark, warm dark squircle)
//   packages/ui/public/favicon.svg, favicon.png        the menu bar glyph in brand gold, and a 64 px PNG
// Usage: node scripts/make-icon.mjs, then regenerate the bundle icons from source.png (see README).
//        node scripts/make-icon.mjs --linux-tray renders only the Linux tray glyphs.
import { readFileSync, writeFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const brand = (file) => path(`../../../docs/brand/${file}`);

// ---------- The mark ----------
// One petal path, drawn four times around the center (see docs/brand/isotipo.svg), plus the
// center dot. The source SVG's transforms are reused verbatim so the mark stays true to the
// brand file.
const source = readFileSync(brand("isotipo.svg"), "utf8");
const petalPath = source.match(/<path d="([^"]+)"/)?.[1];
if (!petalPath) throw new Error("could not read the petal path from docs/brand/isotipo.svg");
const PETAL_TURNS = [
	"",
	"matrix(0,1,-1,0,220.058812,0.065445)",
	"matrix(-1,0,0,-1,218.553928,219.924296)",
	"matrix(0,-1,1,0,-1.504884,218.373399)",
];

/** The mark as a group of paths, filled with `fill` (or the brand gradient when undefined). */
function mark(fill, extra = "") {
	const petals = PETAL_TURNS.map(
		(transform) =>
			`<path d="${petalPath}"${fill ? ` fill="${fill}"` : ' fill="url(#mark-gold)"'}${transform ? ` transform="${transform}"` : ""}/>`,
	).join("");
	const dot = `<circle cx="578" cy="657" r="76" fill="${fill ?? "#dcbb83"}" transform="matrix(0.211801,0,0,0.211801,-13.143863,-29.933663)"/>`;
	return `<g transform="matrix(5.891595,0,0,5.891595,6.184395,6.523408)"${extra}>${petals}${dot}</g>`;
}

const GRADIENT_DEFS =
	'<defs><radialGradient id="mark-gold" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(44.991213,-42.591681,42.591681,44.991213,129.374731,87.068737)"><stop offset="0" stop-color="#e2c187"/><stop offset="1" stop-color="#b89c6b"/></radialGradient></defs>';

// ---------- Menu bar ----------
// Template images: macOS reads only the alpha channel and tints them for the menu bar.
// Badge geometry lives in the mark's own 1300-unit canvas (top-right corner).
const BADGE = { cx: 1040, cy: 250, r: 120, gap: 60 };

// The mark's own canvas is 1300; view it with a small margin so it clears the disc rim.
const VIEWBOX = "55 55 1190 1190";

function glyph({ ring = false, badge = false, opacity = 1 }) {
	const ringArt = ring
		? '<circle cx="650" cy="650" r="600" fill="none" stroke="#000" stroke-width="70" stroke-dasharray="150 170" stroke-linecap="round"/>'
		: "";
	const knockout = badge
		? `<mask id="m"><rect width="1300" height="1300" fill="#fff"/><circle cx="${BADGE.cx}" cy="${BADGE.cy}" r="${BADGE.r + BADGE.gap}"/></mask>`
		: "";
	const dot = badge
		? `<circle cx="${BADGE.cx}" cy="${BADGE.cy}" r="${BADGE.r}" fill="#000" stroke="none"/>`
		: "";
	return `${knockout}<g opacity="${opacity}" fill="#000" stroke="none"${badge ? ' mask="url(#m)"' : ""}>${mark("#000")}${ringArt}</g>${dot}`;
}

const glyphs = {
	ready: glyph({}),
	working: glyph({ ring: true }),
	"needs-you": glyph({ badge: true }),
	unavailable: glyph({ opacity: 0.4 }),
};

// Linux panels are light or dark and do not tint icons: a light gray mark over a dark
// outline reads on both. The badge keeps the Dot's amber.
function linuxLayer(fill, { ring, wide }) {
	const shape = wide
		? mark(fill).replace(/<path d=/g, `<path stroke="${fill}" stroke-width="150" d=`)
		: mark(fill);
	const ringArt = ring
		? `<circle cx="650" cy="650" r="600" fill="none" stroke="${fill}" stroke-width="${wide ? 190 : 70}" stroke-dasharray="${wide ? "220 100" : "150 170"}" stroke-linecap="round"/>`
		: "";
	return `<g stroke-linejoin="round">${shape}${ringArt}</g>`;
}

function linuxGlyph(options) {
	const opacity = options.opacity ?? 1;
	const ring = options.ring === true;
	// Outline: the mark (and ring) again, stroked wide and dark, so a light panel gets a dark edge.
	const outline = linuxLayer("#161015", { ring, wide: true });
	const face = linuxLayer("#ececec", { ring, wide: false });
	if (!options.badge) return `<g opacity="${opacity}">${outline}${face}</g>`;
	const knockout = `<mask id="m"><rect width="1300" height="1300" fill="#fff"/><circle cx="${BADGE.cx}" cy="${BADGE.cy}" r="${BADGE.r + BADGE.gap}"/></mask>`;
	// The needs-you badge keeps the Dot's amber with a dark rim so it reads on light and dark panels.
	const badge = `<circle cx="${BADGE.cx}" cy="${BADGE.cy}" r="${BADGE.r + 35}" fill="#161015"/><circle cx="${BADGE.cx}" cy="${BADGE.cy}" r="${BADGE.r}" fill="#f5a524"/>`;
	return `<g opacity="${opacity}">${knockout}<g mask="url(#m)">${outline}${face}</g>${badge}</g>`;
}

const linuxGlyphs = {
	ready: linuxGlyph({}),
	working: linuxGlyph({ ring: true }),
	"needs-you": linuxGlyph({ badge: true }),
	unavailable: linuxGlyph({ opacity: 0.45 }),
};

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}"><title>wise dots</title>${GRADIENT_DEFS}${mark()}</svg>\n`;

// ---------- App icon ----------
// macOS icon grid: an 824 px squircle centered in 1024, leaving room for its shadow.
function squircle(center, radius, exponent = 5, steps = 240) {
	const points = [];
	for (let i = 0; i < steps; i++) {
		const t = (i / steps) * 2 * Math.PI;
		const [c, s] = [Math.cos(t), Math.sin(t)];
		const x = center + radius * Math.sign(c) * Math.abs(c) ** (2 / exponent);
		const y = center + radius * Math.sign(s) * Math.abs(s) ** (2 / exponent);
		points.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
	}
	return `M${points.join("L")}Z`;
}

const shape = squircle(512, 412);
const art = 760; // the mark fills ~92% of the squircle, like the Dot's disc
const appIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
${GRADIENT_DEFS}
<defs>
	<radialGradient id="bg" cx="50%" cy="40%" r="62%"><stop offset="0" stop-color="#241b0e"/><stop offset="0.75" stop-color="#0b0a07"/></radialGradient>
	<clipPath id="clip"><path d="${shape}"/></clipPath>
	<filter id="shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="12" stdDeviation="14" flood-color="#000" flood-opacity="0.5"/></filter>
</defs>
<path d="${shape}" fill="url(#bg)" filter="url(#shadow)"/>
<g clip-path="url(#clip)">
	<g transform="translate(${512 - art / 2} ${512 - art / 2}) scale(${art / 1300})">${GRADIENT_DEFS}${mark()}</g>
	<path d="${shape}" transform="translate(0 4)" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="4"/>
	<path d="${shape}" fill="none" stroke="rgba(226,193,135,0.25)" stroke-width="8"/>
</g>
</svg>`;

// ---------- Render ----------
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

async function render(svg, size, out) {
	await page.setContent(`<body style="margin:0;background:transparent">${svg}</body>`);
	await page.locator("svg").evaluate((el, s) => {
		el.setAttribute("width", s);
		el.setAttribute("height", s);
	}, size);
	await page.locator("svg").screenshot({ path: out, omitBackground: true });
	console.log(`wrote ${out} (${size}px)`);
}

await mkdir(path("../src-tauri/icons/tray/linux"), { recursive: true });
for (const [name, body] of Object.entries(linuxGlyphs)) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}">${body}</svg>`;
	await render(svg, 32, path(`../src-tauri/icons/tray/linux/${name}.png`));
}
if (process.argv.includes("--linux-tray")) {
	await browser.close();
	process.exit(0);
}
for (const [name, body] of Object.entries(glyphs)) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}">${body}</svg>`;
	await render(svg, 18, path(`../src-tauri/icons/tray/${name}.png`));
	await render(svg, 36, path(`../src-tauri/icons/tray/${name}@2x.png`));
}
await render(appIcon, 1024, path("../src-tauri/icons/source.png"));
writeFileSync(path("../../../packages/ui/public/favicon.svg"), favicon);
await render(favicon, 64, path("../../../packages/ui/public/favicon.png"));
await browser.close();
